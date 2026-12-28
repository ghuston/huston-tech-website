// The questionnaire's begin, entry, save and send routes (spec sections 4 to 6 and 8). Mocked fetch and storage only.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, test } from "node:test";
import { createStartWorker } from "./site-start.ts";
import { call, fixture, IP, json, makeWorld, PUBLIC_EMAIL, SECRET_WORDS, SITE, WHO, type World } from "./site-start-fake.ts";
import { retryDelay } from "./site-start-store.ts";

const worker = createStartWorker(fixture, PUBLIC_EMAIL);
let world: World;
let keys: string[] = [];
retryDelay.ms = 0;

beforeEach(async () => {
  world = await makeWorld();
  keys = [];
});

afterEach(() => {
  Date.now = realNow;
  ahead = 0;
  world.restore();
  // No log line may hold a key, its hash, an address, the caller's IP, a secret or anything the client typed.
  const forbidden = [...keys, ...keys.map(hashOf), WHO.email, WHO.business, WHO.firstName, SECRET_WORDS, IP, "re_test", "turnstile-test-secret"];
  for (const line of world.logs) for (const word of forbidden) assert.ok(!line.includes(word), `log line leaked "${word}": ${line}`);
});

const hashOf = (key: string): string => createHash("sha256").update(key).digest("hex");
const send = (request: Request) => worker.fetch(request, world.env);
/** Moves the clock the send cap reads; put back after each test. */
const realNow = Date.now;
let ahead = 0;
const pass = (seconds: number) => {
  ahead += seconds * 1000;
  Date.now = () => realNow() + ahead;
};
const beginBody = { ...WHO, turnstileToken: "tok" };
const answers = { do: SECRET_WORDS, site: { pick: "yes", more: { url: "acme.example" } }, facts: { fields: { phone: "555-0100" } } };
const sendBody = { version: 3, answers, who: WHO };
/** The whole link email, in the approved words. */
const linkText = (key: string): string => `Hi,

Here is your link to the Huston Logic questionnaire. It opens your answers on any phone or computer:

${SITE}/start#k=${key}

Most questions are optional, so skip whatever you like. It saves as you go.

Keep this email to yourself: anyone with the link can read and change your answers.

Grant Huston
Huston Logic
`;

async function begin(): Promise<string> {
  const response = await send(call("/api/start/begin", { body: beginBody }));
  assert.equal(response.status, 200);
  const key = (await json(response)).key as string;
  keys.push(key);
  world.calls.length = 0;
  return key;
}

const KEYED: [string, string, unknown][] = [
  ["GET", "/api/start/entry", undefined],
  ["POST", "/api/start/save", { version: 3, answers: {} }],
  ["POST", "/api/start/send", sendBody],
  ["POST", "/api/start/file", new Uint8Array([1])],
  ["POST", "/api/start/files-done", {}],
];
const ALL: [string, string, unknown][] = [["POST", "/api/start/begin", beginBody], ...KEYED];

describe("layers every route shares", () => {
  test("an unknown path is 404, the wrong method is 405, and answers carry the security headers", async () => {
    assert.equal((await send(call("/api/start/nothing", { body: {} }))).status, 404);
    const wrong = await send(call("/api/start/save", { method: "GET" }));
    assert.equal(wrong.status, 405);
    assert.equal(wrong.headers.get("allow"), "POST");
    assert.equal(wrong.headers.get("cache-control"), "no-store");
    assert.equal(wrong.headers.get("x-content-type-options"), "nosniff");
    assert.equal(wrong.headers.get("content-security-policy"), "default-src 'none'; frame-ancestors 'none'");
    assert.equal((await send(call("/api/start/entry", { body: {} }))).status, 405);
  });

  for (const [method, path, body] of ALL) {
    test(`${path} refuses another origin and reads nothing`, async () => {
      const response = await send(call(path, { method, body, key: "k".repeat(43), origin: "https://evil.example", headers: { "sec-fetch-site": "cross-site" } }));
      assert.equal(response.status, 403);
      assert.equal((await json(response)).error, "rejected");
      assert.equal(world.calls.length, 0);
    });

    test(`${path} is refused over the rate limit, and when the limiter is missing`, async () => {
      const full = { limit: async () => ({ success: false }) };
      for (const limiter of [full, undefined]) {
        world.env.START_RATE_LIMIT = limiter;
        world.env.START_KEYED_RATE_LIMIT = limiter;
        const response = await send(call(path, { method, body, key: "k".repeat(43) }));
        assert.equal(response.status, 429);
        assert.equal((await json(response)).error, "rate_limited");
      }
      assert.equal(world.calls.length, 0);
    });
  }

  test("a GET with no Origin (as browsers send it) is allowed; a JSON route refuses another content type", async () => {
    const key = await begin();
    assert.equal((await send(call("/api/start/entry", { method: "GET", key, origin: null }))).status, 200);
    assert.equal((await send(call("/api/start/save", { key, body: {}, headers: { "content-type": "text/plain" } }))).status, 415);
  });

  test("each route has its size limit", async () => {
    const key = "k".repeat(43);
    for (const [path, size] of [["/api/start/begin", 4 * 1024], ["/api/start/save", 96 * 1024], ["/api/start/send", 96 * 1024], ["/api/start/files-done", 1024]] as const) {
      const response = await send(call(path, { key, body: { pad: "x".repeat(size) } }));
      assert.equal(response.status, 413, path);
    }
    assert.equal(world.calls.length, 0);
  });

  for (const [method, path, body] of KEYED) {
    test(`${path} answers 401 for a missing, malformed or unknown key`, async () => {
      for (const key of [undefined, "short", "u".repeat(43)]) {
        const response = await send(call(path, { method, body, key }));
        assert.equal(response.status, 401, String(key));
        const answer = await json(response);
        assert.equal(answer.error, "no_key");
        assert.equal(answer.message, "That link doesn't open anything. It may have expired. Start again and your answers on this device come with you.");
      }
      assert.equal(world.calls.length, 0);
    });
  }

  test("an expired entry is as good as no entry", async () => {
    const key = await begin();
    world.kv.now += 181 * 86_400_000;
    assert.equal((await send(call("/api/start/entry", { method: "GET", key }))).status, 401);
  });
});

describe("begin", () => {
  test("stores only the key's hash, for 180 days, and answers the key once", async () => {
    const response = await send(call("/api/start/begin", { body: beginBody }));
    const answer = await json(response);
    keys.push(answer.key);
    assert.match(answer.key, /^[A-Za-z0-9_-]{43}$/);
    assert.equal(answer.emailed, true);
    assert.ok(world.kv.data.has(`intake:${hashOf(answer.key)}`));
    assert.equal(world.kv.puts.find((p) => p.key === `intake:${hashOf(answer.key)}`)?.ttl, 180 * 86_400);
    for (const [key, { value }] of world.kv.data) assert.ok(!key.includes(answer.key) && !value.includes(answer.key));
    const entry = world.kv.entry();
    assert.deepEqual({ business: entry.business, firstName: entry.firstName, email: entry.email, version: entry.version, sent: entry.sent }, { ...WHO, version: 3, sent: [] });
    assert.deepEqual(world.limits.begin, [`ip:${IP}`]);
  });

  test("sends one email in the approved words, with nothing the client typed in it", async () => {
    const answer = await json(await send(call("/api/start/begin", { body: beginBody })));
    keys.push(answer.key);
    const [email, ...rest] = world.emails();
    assert.equal(rest.length, 0);
    assert.deepEqual(email.to, [WHO.email]);
    assert.equal(email.from, "Huston Logic <grant@hustonlogic.com>");
    assert.equal(email.subject, "Your link to pick this up later");
    assert.equal(
      email.text,
      linkText(answer.key),
    );
    assert.deepEqual(email.headers, { "Auto-Submitted": "auto-generated" });
    assert.equal(email.html, undefined);
    for (const word of Object.values(WHO)) assert.ok(!`${email.subject}${email.text}`.includes(word), word);
  });

  test("the link comes from the site's settings, never the request", async () => {
    const elsewhere = "https://huston-site.example.workers.dev";
    world.answers.turnstile = { success: true, hostname: new URL(elsewhere).hostname, action: "start" };
    const answer = await json(await send(call("/api/start/begin", { body: beginBody, url: elsewhere, origin: elsewhere })));
    keys.push(answer.key);
    // The whole text, so no other address can be anywhere in it.
    assert.equal(world.emails()[0].text, linkText(answer.key));
  });

  test("at most 3 link emails a day go to one address, however it is written", async () => {
    const results: boolean[] = [];
    for (const email of [WHO.email, "ADA@example.org", "ada+two@example.org", "ada+three@example.org"]) {
      const answer = await json(await send(call("/api/start/begin", { body: { ...beginBody, email } })));
      keys.push(answer.key);
      results.push(answer.emailed);
    }
    assert.deepEqual(results, [true, true, true, false]);
    assert.equal(world.emails().length, 3);
    // Every key is one of the two hashed shapes, so none can hold an address or any part of one.
    assert.ok(world.kv.data.size > 0);
    for (const key of world.kv.data.keys()) assert.match(key, /^intake:(?:[0-9a-f]{64}|mail:[0-9a-f]{64}:\d{4}-\d{2}-\d{2})$/);
  });

  test("one Gmail inbox is one address, however its dots and domain are written", async () => {
    const results: boolean[] = [];
    for (const email of ["janedoe@gmail.com", "jane.doe@gmail.com", "J.a.n.e.doe+x@googlemail.com", "jan.edoe@GoogleMail.com"]) {
      const answer = await json(await send(call("/api/start/begin", { body: { ...beginBody, email } })));
      keys.push(answer.key);
      results.push(answer.emailed);
    }
    assert.deepEqual(results, [true, true, true, false]);
    // Elsewhere a dot is part of the address.
    const other = await json(await send(call("/api/start/begin", { body: { ...beginBody, email: "a.da@example.org" } })));
    keys.push(other.key);
    assert.equal(other.emailed, true);
  });

  test("when the email count cannot be written, no email is sent", async () => {
    world.kv.failPuts = ["intake:mail:"];
    const answer = await json(await send(call("/api/start/begin", { body: beginBody })));
    keys.push(answer.key);
    assert.equal(answer.emailed, false);
    assert.equal(world.emails().length, 0);
  });

  test("an email that cannot be sent still starts the client", async () => {
    world.answers.email = 400;
    const answer = await json(await send(call("/api/start/begin", { body: beginBody })));
    keys.push(answer.key);
    assert.equal(answer.ok, true);
    assert.equal(answer.emailed, false);
    assert.ok(answer.key);
  });

  test("refuses the honeypot, unknown keys and unusable boxes without storing anything", async () => {
    for (const [body, error] of [
      [{ ...beginBody, company_fax: "555" }, "rejected"],
      [{ ...beginBody, extra: 1 }, "rejected"],
      [{ ...beginBody, email: "nope" }, "invalid"],
      [{ ...beginBody, business: "  " }, "invalid"],
      [{ ...beginBody, business: "b".repeat(101) }, "invalid"],
    ] as const) {
      const response = await send(call("/api/start/begin", { body }));
      assert.equal(response.status, 400);
      assert.equal((await json(response)).error, error);
    }
    assert.equal(world.kv.data.size, 0);
    assert.equal(world.calls.length, 0);
  });

  test("Turnstile must pass, for this host and the action 'start'", async () => {
    for (const turnstile of [{ success: false }, { success: true, hostname: "evil.example", action: "start" }, { success: true, hostname: "hustonlogic.com", action: "contact" }]) {
      world.answers.turnstile = turnstile;
      assert.equal((await send(call("/api/start/begin", { body: beginBody }))).status, 403);
    }
    assert.equal((await send(call("/api/start/begin", { body: { ...WHO, turnstileToken: "" } }))).status, 403);
    world.env.TURNSTILE_SECRET_KEY = undefined;
    assert.equal((await send(call("/api/start/begin", { body: beginBody }))).status, 502);
    assert.equal(world.kv.data.size, 0);
    assert.equal(world.emails().length, 0);
  });

  test("production without its storage fails instead of pretending", async () => {
    world.env.EDITOR_KV = undefined;
    assert.equal((await send(call("/api/start/begin", { body: beginBody }))).status, 502);
  });
});

describe("entry and save", () => {
  test("save keeps the cleaned answers and renews the 180 days; entry gives them back", async () => {
    const key = await begin();
    world.kv.puts.length = 0;
    const saved = await json(await send(call("/api/start/save", { key, body: { version: 3, answers: { ...answers, junk: "x" } } })));
    assert.equal(saved.ok, true);
    assert.deepEqual(world.kv.puts, [{ key: `intake:${hashOf(key)}`, ttl: 180 * 86_400 }]);
    const view = await json(await send(call("/api/start/entry", { method: "GET", key })));
    assert.deepEqual(view, { ok: true, who: WHO, version: 3, answers, updatedAt: saved.updatedAt, sent: [], files: [] });
    assert.deepEqual(world.limits.keyed, [`key:${hashOf(key)}`, `ip:${IP}`, `key:${hashOf(key)}`, `ip:${IP}`]);
  });

  test("save takes a usable change to the welcome boxes and ignores an unusable one", async () => {
    const key = await begin();
    await send(call("/api/start/save", { key, body: { version: 3, answers: {}, who: { business: "Acme Roofs", email: "nope" } } }));
    const entry = world.kv.entry();
    assert.equal(entry.business, "Acme Roofs");
    assert.equal(entry.email, WHO.email);
  });

  test("a save that cannot be written says so, so the browser tries again", async () => {
    const key = await begin();
    world.kv.failPuts = ["intake:"];
    const response = await send(call("/api/start/save", { key, body: { version: 3, answers } }));
    assert.equal(response.status, 503);
    assert.equal((await json(response)).error, "failed");
  });
});

describe("send", () => {
  test("appends the eleven columns, emails Grant the brief and marks the entry sent", async () => {
    const key = await begin();
    const answer = await json(await send(call("/api/start/send", { key, body: sendBody })));
    assert.deepEqual(answer, { ok: true, event: "Submitted", filesOffered: true, updatedAt: world.kv.entry().updatedAt });
    const [{ tab, row }] = world.rows();
    assert.equal(tab, "Questionnaires");
    assert.equal(row.length, 11);
    const entry = world.kv.entry();
    assert.deepEqual(row.slice(0, 7), [entry.sent[0], "Submitted", WHO.business, WHO.firstName, WHO.email, "555-0100", "acme.example"]);
    assert.ok(row[7].startsWith("Everything in quotes below was typed by the client."));
    assert.ok(row[7].includes(`"${SECRET_WORDS}"`));
    assert.deepEqual(JSON.parse(row[8]), answers);
    assert.deepEqual(row.slice(9), ["3", "production"]);
    const [email] = world.emails();
    assert.equal(email.subject, "Questionnaire: Acme Roofing");
    assert.equal(email.reply_to, WHO.email);
    assert.deepEqual(email.to, ["grant@hustonlogic.com"]);
    assert.ok(email.text.includes(row[7]));
    assert.equal(email.html, undefined);
    assert.deepEqual(entry.answers, answers);
  });

  test("a second send is an update, with its own row", async () => {
    const key = await begin();
    await send(call("/api/start/send", { key, body: sendBody }));
    pass(31);
    const answer = await json(await send(call("/api/start/send", { key, body: sendBody })));
    assert.equal(answer.event, "Updated");
    assert.deepEqual(world.rows().map((r) => r.row[1]), ["Submitted", "Updated"]);
    assert.equal(world.kv.entry().sent.length, 2);
  });

  test("a formula in a box stays text in the Sheet, and the subject holds one capped line", async () => {
    const key = await begin();
    await send(call("/api/start/send", { key, body: { ...sendBody, who: { ...WHO, business: `=cmd\r\nBcc: x@evil.example ${"b".repeat(60)}` } } }));
    assert.ok(world.rows()[0].row[2].startsWith("'=cmd Bcc:"));
    const [email] = world.emails();
    assert.ok(!/[\r\n]/.test(email.subject) && email.subject.length <= 120);
  });

  test("answers too long for one cell are cut and say so", async () => {
    const big = createStartWorker({ version: 1, chapters: [], screens: Array.from({ length: 60 }, (_, i) => ({ id: `t${i}`, chapter: 1, kind: "text", size: "long", question: "Q", label: "L", brief: "words" })) }, PUBLIC_EMAIL);
    const key = await begin();
    const long = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`t${i}`, "x".repeat(1200)]));
    assert.equal((await big.fetch(call("/api/start/send", { key, body: { ...sendBody, answers: long } }), world.env)).status, 200);
    const { row } = world.rows()[0];
    assert.ok(row[8].length <= 50_000 && row[8].endsWith("[cut: too long for one cell]"));
    assert.ok(row[7].length < 40_000);
  });

  test("succeeds if the Sheet fails and the email goes, and the reverse", async () => {
    for (const fail of ["sheets", "email"] as const) {
      const key = await begin();
      world.answers = { ...world.answers, sheets: 200, email: 200, [fail]: 400 };
      const response = await send(call("/api/start/send", { key, body: sendBody }));
      assert.equal(response.status, 200, fail);
      if (fail === "sheets") assert.ok(world.emails().at(-1)?.text.includes("NOT saved to the Sheet"));
      world.kv.data.clear();
    }
  });

  test("says it did not send when both fail, and does not mark it sent", async () => {
    const key = await begin();
    world.answers = { ...world.answers, sheets: 400, email: 400 };
    const response = await send(call("/api/start/send", { key, body: sendBody }));
    assert.equal(response.status, 502);
    assert.equal((await json(response)).message, "That didn't send. Your answers are safe. Try again in a minute.");
    assert.deepEqual(world.kv.entry().sent, []);
  });

  test("refuses while one of the four needed is missing", async () => {
    const key = await begin();
    for (const body of [{ ...sendBody, answers: {} }, { ...sendBody, who: { ...WHO, firstName: "" } }, { version: 3, answers }]) {
      const response = await send(call("/api/start/send", { key, body }));
      assert.equal(response.status, 400);
      assert.equal((await json(response)).error, "invalid");
    }
    assert.equal(world.calls.length, 0);
  });

  test("retries the entry once, so files can be added after a quick second write", async () => {
    const key = await begin();
    world.kv.failPuts = ["intake:sent:"];
    const answer = await json(await send(call("/api/start/send", { key, body: sendBody })));
    assert.equal(answer.filesOffered, true);
    assert.equal(world.kv.entry().sent.length, 1);
    pass(31);
    world.kv.failPuts = [`intake:sent:`, `intake:sent:`];
    const again = await json(await send(call("/api/start/send", { key, body: sendBody })));
    assert.equal(again.ok, true, "the note went through, so it is a success");
    assert.equal(again.filesOffered, false);
  });

  test("an entry that could not be written gets no stamp, so the browser saves it again", async () => {
    const key = await begin();
    world.kv.failPuts = [`intake:${hashOf(key)}`, `intake:${hashOf(key)}`];
    const answer = await json(await send(call("/api/start/send", { key, body: sendBody })));
    assert.deepEqual([answer.ok, answer.updatedAt], [true, ""]);
  });

  const CAPPED = "You've sent a few updates today. Your answers are saved. Send again tomorrow.";
  const TOO_SOON = "That was quick. Give it half a minute, then send again.";
  const note = (key: string, words = SECRET_WORDS) => send(call("/api/start/send", { key, body: { ...sendBody, answers: { ...answers, do: words } } }));

  test("not more often than one send in 30 seconds; the answers are saved all the same", async () => {
    const key = await begin();
    assert.equal((await note(key)).status, 200);
    pass(29);
    const response = await note(key, "Newer words.");
    assert.equal(response.status, 429);
    const refused = await json(response);
    assert.equal(refused.message, TOO_SOON);
    assert.equal(refused.updatedAt, world.kv.entry().updatedAt, "the browser learns which copy its answers are now");
    assert.equal(world.emails().length, 1, "the first send only");
    assert.equal(world.rows().length, 1);
    assert.equal(world.kv.entry().answers.do, "Newer words.");
    pass(2);
    assert.equal((await note(key)).status, 200);
  });

  test("at most six sends in any 24 hours", async () => {
    const key = await begin();
    for (let i = 0; i < 6; i++) {
      assert.equal((await note(key)).status, 200, String(i));
      pass(31);
    }
    const response = await note(key, "The seventh.");
    assert.equal(response.status, 429);
    assert.equal((await json(response)).message, CAPPED);
    assert.equal(world.kv.entry().answers.do, "The seventh.");
    assert.equal(world.rows().length, 6);
    pass(86_400);
    assert.equal((await note(key)).status, 200);
  });

  test("a send that reached nobody does not count, and a count that cannot be written sends nothing", async () => {
    const key = await begin();
    world.answers = { ...world.answers, sheets: 400, email: 400 };
    assert.equal((await note(key)).status, 502);
    world.answers = { ...world.answers, sheets: 200, email: 200 };
    assert.equal((await note(key)).status, 200);
    pass(31);
    world.kv.failPuts = ["intake:sends:"];
    const uncounted = await note(key);
    assert.equal(uncounted.status, 429);
    assert.equal((await json(uncounted)).message, TOO_SOON, "not the day's cap, so not tomorrow");
    assert.equal(world.rows().length, 2);
  });

  test("the day's cap slides: the sixth-oldest send leaving the 24 hours makes room for one more", async () => {
    const key = await begin();
    for (let i = 0; i < 6; i++) {
      assert.equal((await note(key)).status, 200, String(i));
      pass(3600);
    }
    pass(86_400 - 6 * 3600 - 60);
    assert.equal((await json(await note(key))).message, CAPPED);
    pass(120);
    assert.equal((await note(key)).status, 200);
    pass(60);
    assert.equal((await json(await note(key))).message, CAPPED);
  });
});

describe("a preview: nothing stored", () => {
  const preview = "https://branch-huston-site.example.workers.dev";
  const at = (path: string, body: unknown) => call(path, { body, url: preview, origin: preview });

  beforeEach(() => {
    world.env = { ...world.env, SITE_ENV: "preview", EDITOR_KV: undefined, UPLOADS: undefined };
    world.answers.turnstile = { success: true, hostname: new URL(preview).hostname, action: "start" };
  });

  test("begin answers no key and sends no email", async () => {
    const answer = await json(await send(at("/api/start/begin", beginBody)));
    assert.deepEqual(answer, { ok: true, key: null, emailed: false });
    assert.equal(world.emails().length, 0);
  });

  test("never writes to a KV namespace even if one is bound", async () => {
    world.env.EDITOR_KV = world.kv as unknown as KVNamespace;
    await send(at("/api/start/begin", beginBody));
    assert.equal(world.kv.data.size, 0);
  });

  test("send takes a fresh Turnstile token, and writes the preview tab and a marked note", async () => {
    const answer = await json(await send(at("/api/start/send", { ...sendBody, turnstileToken: "tok" })));
    assert.deepEqual(answer, { ok: true, event: "Submitted", filesOffered: false, updatedAt: "" });
    assert.equal(world.rows()[0].tab, "Questionnaires preview");
    assert.equal(world.rows()[0].row[10], "preview");
    assert.equal(world.emails()[0].subject, "[Preview] Questionnaire: Acme Roofing");
    assert.deepEqual(world.emails()[0].to, ["grant@hustonlogic.com"]);
    assert.equal((await send(at("/api/start/send", sendBody))).status, 403);
  });

  test("save and the file routes say there is nowhere to keep it", async () => {
    assert.equal((await send(at("/api/start/save", { version: 3, answers: {} }))).status, 503);
    const file = await send(at("/api/start/file", new Uint8Array([1])));
    assert.equal(file.status, 503);
    assert.equal((await json(file)).message, `I can't take files here. Email them to me instead. ${PUBLIC_EMAIL}`);
    assert.equal((await send(at("/api/start/files-done", {}))).status, 503);
  });
});

describe("local development", () => {
  test("sends nothing", async () => {
    const local = "http://localhost:8787";
    world.env.SITE_ENV = "development";
    world.answers.turnstile = { success: true, hostname: "example.com" };
    const started = await json(await send(call("/api/start/begin", { body: beginBody, url: local, origin: local })));
    keys.push(started.key);
    const sent = await send(call("/api/start/send", { key: started.key, body: sendBody, url: local, origin: local }));
    assert.equal(sent.status, 200);
    assert.equal(world.rows().length, 0);
    assert.equal(world.emails().length, 0);
  });
});
