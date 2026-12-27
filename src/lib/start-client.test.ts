// The browser's calls for one questionnaire (src/components/start/api.ts) go one at a time, so a Send never races a save.
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { earlierFiles } from "../components/start/answers.ts";
import { filesDone, filesDoneUntilHeard, readEntry, save, send, sendFile } from "../components/start/api.ts";
import { emptyDraft, type Draft } from "../components/start/draft.ts";
import type { StartAnswers } from "./start-types.ts";
import { canReturnToReview, mergeEntry, seenAfterMove, taken } from "../components/start/resume.ts";

const KEY = "k".repeat(43);
const BODY = { version: 1, answers: {} };
const SEND = { ...BODY, who: { business: "Corner Loaf", firstName: "Dana", email: "dana@example.org" } };

/** Every request that has started, each waiting to be answered. */
let started: { path: string; keepalive: boolean; answer: (status?: number) => void }[] = [];
const realFetch = globalThis.fetch;

beforeEach(() => {
  started = [];
  globalThis.fetch = ((input: string, init: RequestInit = {}) =>
    new Promise<Response>((resolve) => {
      started.push({
        path: String(input).replace("/api/start/", ""),
        keepalive: Boolean(init.keepalive),
        answer: (status = 200) => resolve(new Response(JSON.stringify({ ok: status === 200 }), { status })),
      });
    })) as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const paths = () => started.map((s) => s.path);
async function answerLast(status?: number) {
  started[started.length - 1]?.answer(status);
  await tick();
}

test("a send waits for the save in flight, and no save starts until the send has answered", async () => {
  const calls = [save(KEY, BODY), send(KEY, SEND), save(KEY, BODY)];
  await tick();
  assert.deepEqual(paths(), ["save"]);
  await answerLast();
  assert.deepEqual(paths(), ["save", "send"]);
  await answerLast();
  assert.deepEqual(paths(), ["save", "send", "save"]);
  await answerLast();
  await Promise.all(calls);
});

test("the entry, a file and its note wait their turn too, and a failed call does not stop the line", async () => {
  const calls = [readEntry(KEY), sendFile(KEY, new File(["x"], "a.png")), filesDone(KEY), save(KEY, BODY)];
  await tick();
  for (const [i, path] of ["entry", "file", "files-done", "save"].entries()) {
    assert.equal(started.length, i + 1);
    assert.equal(started[i]?.path, path);
    await answerLast(i === 1 ? 502 : 200);
  }
  await Promise.all(calls);
});

test("the save made as the tab closes goes at once, unless a send is carrying the answers", async () => {
  const first = save(KEY, BODY);
  await tick();
  const closing = save(KEY, BODY, true);
  await tick();
  assert.deepEqual(started.map((s) => s.keepalive), [false, true]);
  for (const s of started) s.answer();
  await Promise.all([first, closing]);

  started = [];
  const sending = send(KEY, SEND);
  await tick();
  assert.deepEqual(await save(KEY, BODY, true), { ok: false, status: 0 });
  assert.deepEqual(paths(), ["send"]);
  await answerLast();
  await sending;
});

/** The page, and waits that end when the test says. */
function rig(results: number[]) {
  const page = new EventTarget();
  const waits: number[] = [];
  globalThis.fetch = (async () => {
    const status = results.shift() ?? 502;
    return new Response(JSON.stringify(status === 200 ? { ok: true, reported: 1 } : { ok: false }), { status });
  }) as typeof fetch;
  return { page, waits, wait: async (ms: number) => void waits.push(ms) };
}

test("the note about added files is tried three times: at once, after 3 s and after 10 s more", async () => {
  const failing = rig([502, 502, 502, 200]);
  assert.equal(await filesDoneUntilHeard(KEY, failing.page, failing.wait), "failed");
  assert.deepEqual(failing.waits, [3000, 10_000]);

  const second = rig([429, 200]);
  assert.equal(await filesDoneUntilHeard(KEY, second.page, second.wait), "told");
  assert.deepEqual(second.waits, [3000]);
});

test("the tries stop when the page goes away", async () => {
  const gone = rig([502, 200]);
  const leaving = async () => {
    gone.page.dispatchEvent(new Event("pagehide"));
    await new Promise(() => {});
  };
  assert.equal(await filesDoneUntilHeard(KEY, gone.page, leaving), "left");
});

// Resuming (src/components/start/resume.ts): which answers win never depends on two clocks agreeing.
const entry = (updatedAt: string, what = "server") => ({ who: SEND.who, version: 1, answers: (what ? { what } : {}) as StartAnswers, updatedAt, sent: [] as string[], files: [] });
const local = (patch: Partial<Draft>): Draft => ({ ...emptyDraft, key: KEY, begun: true, who: SEND.who, answers: { what: "device" }, at: "what", ...patch });
const SERVER = "2027-01-01T10:00:00.000Z";
const OLD = "2026-12-31T00:00:00.000Z";
const SLOW = "2027-01-01T09:58:00.000Z";
const FAST = "2027-01-01T10:05:00.000Z";

test("a draft with nothing unsaved takes the server's answers, whatever its clock says", () => {
  assert.deepEqual(mergeEntry(entry(SERVER), KEY, local({ updatedAt: FAST, base: OLD })).answers, { what: "server" });
});

test("unsaved answers win while the entry is still the one they were typed on, even with a slow clock", () => {
  const merged = mergeEntry(entry(SERVER), KEY, local({ dirty: true, base: SERVER, updatedAt: SLOW }));
  assert.deepEqual([merged.answers, merged.dirty, merged.base], [{ what: "device" }, true, SERVER]);
  // Begun here and never saved: an entry with no answers has nothing to lose.
  assert.deepEqual(mergeEntry(entry(SERVER, ""), KEY, local({ dirty: true, updatedAt: SLOW })).answers, { what: "device" });
});

test("when both sides changed, the later stamp wins", () => {
  assert.deepEqual(mergeEntry(entry(SERVER), KEY, local({ dirty: true, base: OLD, updatedAt: SLOW })).answers, { what: "server" });
  assert.deepEqual(mergeEntry(entry(SERVER), KEY, local({ dirty: true, base: OLD, updatedAt: FAST })).answers, { what: "device" });
});

test("the entry's sent list and files replace the draft's, and the step is kept", () => {
  const merged = mergeEntry({ ...entry(SERVER), sent: [SERVER] }, KEY, local({ at: "story" }));
  assert.deepEqual([merged.sent, merged.at, merged.filesOffered], [[SERVER], "story", true]);
  assert.equal(mergeEntry({ ...entry(SERVER), sent: [SERVER] }, KEY, null).at, "review");
});

test("Back to review shows once the review has been seen, or after a send", () => {
  assert.equal(canReturnToReview(local({})), false);
  assert.equal(canReturnToReview(local({ sent: [SERVER] })), true);
  assert.equal(seenAfterMove(local({ at: "review" }), "what"), true);
  assert.equal(seenAfterMove(local({ at: "what" }), "review"), true);
  assert.equal(seenAfterMove(local({ at: "what" }), "story"), false);
  assert.equal(canReturnToReview(local({ seenReview: true })), true);
});

test("the earlier files are told apart by id, not by name", () => {
  const files = [{ id: "a", name: "image.jpg" }, { id: "b", name: "image.jpg" }];
  assert.deepEqual(earlierFiles(files, [{ fileId: "b" }, {}]), [files[0]]);
});

test("a send refused for being too soon hands on the stamp of the copy it saved", async () => {
  globalThis.fetch = (async () => new Response(JSON.stringify({ ok: false, message: "Quick.", updatedAt: SERVER }), { status: 429 })) as typeof fetch;
  assert.deepEqual(await send(KEY, SEND), { ok: false, status: 429, message: "Quick.", updatedAt: SERVER });
});

test("answers typed after the Worker took a copy win on the next visit, even with a slow clock", () => {
  const before = local({ updatedAt: SLOW, base: OLD, dirty: true });
  const clean = { ...before, ...taken(before, SLOW, SERVER) };
  assert.deepEqual([clean.dirty, clean.base, clean.updatedAt], [false, SERVER, SERVER]);
  const typed = { ...clean, answers: { what: "newer" }, dirty: true, updatedAt: "2027-01-01T09:59:00.000Z" };
  assert.deepEqual(mergeEntry(entry(SERVER), KEY, typed).answers, { what: "newer" });
  // Typed while the request was on its way: still unsaved, on the new copy.
  assert.deepEqual(taken({ ...before, updatedAt: "later" }, SLOW, SERVER), { base: SERVER });
});

test("a draft written before `base` and `seenReview` existed still opens", () => {
  const older: Partial<Draft> = local({ dirty: true, updatedAt: FAST });
  delete older.base;
  delete older.seenReview;
  const read = { ...emptyDraft, ...older };
  assert.equal(canReturnToReview(read), false);
  assert.deepEqual(mergeEntry(entry(SERVER), KEY, read).answers, { what: "device" });
  assert.deepEqual(mergeEntry(entry(SERVER), KEY, { ...read, updatedAt: SLOW }).answers, { what: "server" });
});

test("a server copy older than the one this device last saved is a stale read, and never replaces it", () => {
  const saved = local({ updatedAt: FAST, base: FAST });
  const merged = mergeEntry(entry(SERVER), KEY, saved);
  assert.deepEqual([merged.answers, merged.dirty, merged.base], [{ what: "device" }, false, FAST]);
  assert.equal(mergeEntry(entry(SERVER), KEY, { ...saved, dirty: true, updatedAt: SLOW }).dirty, true);
});
