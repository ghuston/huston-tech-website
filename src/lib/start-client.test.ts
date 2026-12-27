// The browser's calls for one questionnaire (src/components/start/api.ts) go one at a time, so a Send never races a save.
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { filesDone, filesDoneUntilHeard, readEntry, save, send, sendFile } from "../components/start/api.ts";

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
