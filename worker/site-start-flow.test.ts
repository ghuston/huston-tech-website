// The two halves of the questionnaire, joined, on the real questions: the Sheet row, and one client's whole visit through
// the real routes. Fake storage and mocked fetch only: nothing leaves the machine and no mail is sent.
import assert from "node:assert/strict";
import { test } from "node:test";
import { startQuestions, startUi } from "../src/content/start.ts";
import { cleanAnswers } from "../src/lib/start-answers.ts";
import { worstAnswers } from "../src/lib/start-worst-case.ts";
import type {
  StartAnswers,
  StartBeginAnswer,
  StartEntryAnswer,
  StartFailure,
  StartFileAnswer,
  StartFilesDoneAnswer,
  StartSaveAnswer,
  StartSaveBody,
  StartSendAnswer,
  StartSendBody,
  StartWho,
} from "../src/lib/start-types.ts";
import { IP, makeWorld, SITE, WHO, type World } from "./site-start-fake.ts";
import { sheetRow } from "./site-start-mail.ts";
import worker from "./site-start.ts";

/** The eleven columns, A to K (spec section 6). */
const PHONE = 5;
const SITE_NOW = 6;

const row = (raw: unknown): string[] =>
  sheetRow({ at: "2027-01-01T00:00:00.000Z", event: "Submitted", who: WHO, questions: startQuestions, answers: cleanAnswers(startQuestions, raw), brief: "brief", version: 1, mode: "production" });

test("on the real questions, the phone and the current site land in their columns", () => {
  const raw = {
    website: { pick: "yes", more: { address: "acme.example" } },
    online: [{ where: ["instagram"], link: "instagram.com/acme" }],
    facts: { fields: { name: "Acme Roofing LLC", phone: "555-0100" } },
  };
  const cells = row(raw);
  assert.equal(cells.length, 11);
  assert.equal(cells[PHONE], "555-0100");
  assert.equal(cells[SITE_NOW], "acme.example");
  // An address left in a box the pick no longer shows is not their site.
  assert.equal(row({ website: { pick: "no", more: { address: "old.example" } } })[SITE_NOW], "");
});

/** A failed call as the browser holds it: the HTTP status and the Worker's line. */
type Failed = { ok: false; status: number; message?: string };
/** src/components/start/api.ts, loaded by path: it is the browser's file, so the Worker's type check leaves it alone. */
interface Api {
  begin(who: StartWho, token: string, trap: string): Promise<StartBeginAnswer | Failed>;
  readEntry(key: string): Promise<StartEntryAnswer | Failed>;
  save(key: string, body: StartSaveBody, keepalive?: boolean): Promise<StartSaveAnswer | Failed>;
  send(key: string | null, body: StartSendBody): Promise<StartSendAnswer | Failed>;
  sendFile(key: string, file: File): Promise<StartFileAnswer | Failed>;
  filesDone(key: string): Promise<StartFilesDoneAnswer | Failed>;
}
const browser = <T>(file: string): Promise<T> => import(new URL(`../src/components/start/${file}`, import.meta.url).href) as Promise<T>;
const api = await browser<Api>("api.ts");
const { keyFromHash } = await browser<{ keyFromHash(hash: string): string | null }>("draft.ts");

/** The fake world, with the page's own relative requests going to the routes as a browser would send them. */
async function visit(url: string, run: (world: World) => Promise<void>): Promise<void> {
  const world = await makeWorld();
  const outside = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input !== "string" || !input.startsWith("/")) return outside(input, init);
    const request = new Request(`${url}${input}`, init);
    // A browser adds these itself; it sends no Origin with a same-origin GET.
    if (request.method !== "GET") request.headers.set("origin", url);
    request.headers.set("sec-fetch-site", "same-origin");
    request.headers.set("cf-connecting-ip", IP);
    world.answers.turnstile = { success: true, hostname: new URL(url).hostname, action: "start" };
    return worker.fetch(request, world.env);
  }) as typeof fetch;
  try {
    await run(world);
  } finally {
    world.restore();
  }
}

/** The answer's fields, exactly: nothing missing and nothing the shared type does not have. */
function shaped<T extends { ok: true }>(answer: T | Failed, ...fields: string[]): T {
  assert.equal(answer.ok, true, JSON.stringify(answer));
  assert.deepEqual(Object.keys(answer).sort(), ["ok", ...fields].sort());
  return answer as T;
}

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);

test("a whole visit: begin, open, save as they go, send, add a file, open again", () =>
  visit(SITE, async (world) => {
    const begun = shaped(await api.begin(WHO, "token", ""), "key", "emailed");
    const key = begun.key as string;
    assert.equal(begun.emailed, true);
    // The emailed link is one the page can read.
    const link = String(world.emails()[0]?.text).split("\n").find((line) => URL.canParse(line) && new URL(line).origin === new URL(SITE).origin) ?? "";
    assert.equal(keyFromHash(new URL(link).hash), key);

    const entry = () => api.readEntry(key).then((a) => shaped<StartEntryAnswer>(a, "who", "version", "answers", "updatedAt", "sent", "files"));
    const first = await entry();
    assert.deepEqual([first.who, first.answers, first.sent, first.files], [WHO, {}, [], []]);

    const steps: StartAnswers[] = [{ what: "Roofs." }, { what: "Roofs.", "pair-light": "a" }, { what: "Roofs.", "pair-light": "a", searches: [{ phrase: "roofer" }, {}] }];
    let answers: StartAnswers = {};
    for (answers of steps) shaped(await api.save(key, { version: startQuestions.version, answers, who: WHO }), "updatedAt");

    const sent = shaped(await api.send(key, { version: startQuestions.version, answers, who: WHO }), "event", "filesOffered", "updatedAt");
    assert.deepEqual([sent.event, sent.filesOffered], ["Submitted", true]);

    const added = shaped(await api.sendFile(key, new File([PNG], "logo mark é.png", { type: "image/png" })), "file");
    assert.equal(added.file.name, "logo mark é.png");
    assert.deepEqual(Object.keys(added.file).sort(), ["at", "bytes", "id", "kind", "name"]);
    assert.equal(shaped(await api.filesDone(key), "reported").reported, 1);

    const again = await entry();
    assert.equal(again.sent.length, 1);
    assert.deepEqual(again.files, [added.file]);
    assert.deepEqual(again.answers.searches, [{ phrase: "roofer" }]);
    assert.deepEqual(world.rows().map((r) => r.row[1]), ["Submitted", "Files added"]);
  }));

test("every answer at its cap still fits in a save", () =>
  visit(SITE, async () => {
    const key = shaped(await api.begin(WHO, "token", ""), "key", "emailed").key as string;
    shaped(await api.save(key, { version: startQuestions.version, answers: worstAnswers(startQuestions), who: WHO }), "updatedAt");
  }));

test("a preview keeps nothing, and its send needs a fresh token", () =>
  visit("https://branch-huston-tech-website.example.workers.dev", async (world) => {
    world.env.SITE_ENV = "preview";
    assert.equal(shaped(await api.begin(WHO, "token", ""), "key", "emailed").key, null);
    const body = { version: startQuestions.version, answers: { what: "Roofs." }, who: WHO };
    assert.equal((await api.send(null, body)).ok, false);
    assert.equal(shaped(await api.send(null, { ...body, turnstileToken: "token" }), "event", "filesOffered", "updatedAt").filesOffered, false);
  }));

test("a refusal reaches the page as its status and the Worker's line", () =>
  visit(SITE, async (world) => {
    const dead = (await api.readEntry("x".repeat(43))) as Failed;
    assert.deepEqual(dead, { ok: false, status: 401, message: startUi.deadLink });
    world.env.START_KEYED_RATE_LIMIT = { limit: async () => ({ success: false }) };
    const busy = (await api.save("x".repeat(43), { version: 1, answers: {} })) as Failed;
    assert.equal(busy.status, 429);
    assert.ok(busy.message);
    const raw = (await (await fetch("/api/start/entry")).json()) as StartFailure;
    assert.deepEqual(Object.keys(raw).sort(), ["error", "message", "ok"]);
  }));

test("the brief gives the sample sites in full, on the site's own address whatever the request's", () =>
  visit("https://huston-site.example.workers.dev", async (world) => {
    const key = shaped(await api.begin(WHO, "token", ""), "key", "emailed").key as string;
    shaped(await api.send(key, { version: startQuestions.version, answers: { what: "Roofs.", samples: { bakery: { verdict: "like" } } }, who: WHO }), "event", "filesOffered", "updatedAt");
    const group = startQuestions.screens.flatMap((screen) => (screen.kind === "sites" ? screen.groups : [])).find((g) => g.sites.some((s) => s.id === "bakery"));
    const site = group?.sites.find((s) => s.id === "bakery");
    assert.ok(group && site);
    const line = `- ${site.name}${group.heading ? ` (${group.heading})` : ""}, https://hustonlogic.com/demos/bakery`;
    assert.ok((world.rows()[0]?.row[7] ?? "").split("\n").some((found) => found === line), line);
  }));
