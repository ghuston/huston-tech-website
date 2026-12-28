// The questionnaire's files (spec section 9): each kind, each refusal, the caps and the "Files added" row and email.
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import { START_FILE_LIMITS } from "../src/lib/start-types.ts";
import { handleApi } from "./api.ts";
import { newId } from "./site-start-files.ts";
import { createStartWorker } from "./site-start.ts";
import { call, fixture, json, makeWorld, PUBLIC_EMAIL, WHO, type World } from "./site-start-fake.ts";
import { retryDelay } from "./site-start-store.ts";

const worker = createStartWorker(fixture, PUBLIC_EMAIL);
let world: World;
let key: string;
retryDelay.ms = 0;

const bytes = (head: number[] | string, size = 64): Uint8Array => {
  const out = new Uint8Array(size);
  out.set(typeof head === "string" ? new TextEncoder().encode(head) : head);
  return out;
};
const JPEG = bytes([0xff, 0xd8, 0xff]);
const PNG = bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const WEBP = bytes("RIFF\u0010\u0000\u0000\u0000WEBP");
const HEIC = bytes("\u0000\u0000\u0000\u0018ftypheic");
const pdf = (inside = ""): Uint8Array => new TextEncoder().encode(`%PDF-1.4\n1 0 obj << /Type /Page ${inside} >> endobj\n%%EOF\n`);
const REFUSED = `I can't take that kind of file here. Email it to me instead. ${PUBLIC_EMAIL}`;
const FULL = `That's the most I can take here. Email me the rest. ${PUBLIC_EMAIL}`;

const send = (request: Request) => worker.fetch(request, world.env);
const upload = (body: Uint8Array, name = "logo.png", headers: Record<string, string> = {}) =>
  send(call("/api/start/file", { key, body, headers: { "x-file-name": encodeURIComponent(name), ...headers } }));
const stored = () => [...world.r2.objects.keys()];

beforeEach(async () => {
  world = await makeWorld();
  key = (await json(await send(call("/api/start/begin", { body: { ...WHO, turnstileToken: "t" } })))).key;
  await send(call("/api/start/send", { key, body: { version: 3, answers: { do: "Roofs" }, who: WHO } }));
  world.calls.length = 0;
});

afterEach(() => {
  world.restore();
  for (const line of world.logs) for (const word of [key, WHO.email, WHO.business, "logo"]) assert.ok(!line.includes(word), line);
});

describe("adding a file", () => {
  test("a file id is eight of a-z and 0-9, and 2,000 of them are all different", () => {
    const ids = Array.from({ length: 2000 }, newId);
    for (const id of ids) assert.match(id, /^[a-z0-9]{8}$/);
    assert.equal(new Set(ids).size, ids.length);
  });

  test("keeps each allowed kind as sent, under start/<hash>/, with its details", async () => {
    for (const [body, kind] of [[JPEG, "jpeg"], [PNG, "png"], [WEBP, "webp"], [HEIC, "heic"], [pdf(), "pdf"]] as const) {
      const response = await upload(body, `My ${kind}.${kind}`);
      assert.equal(response.status, 200, kind);
      const { file } = await json(response);
      assert.deepEqual({ name: file.name, kind: file.kind, bytes: file.bytes }, { name: `My ${kind}.${kind}`, kind, bytes: body.length });
    }
    assert.equal(stored().length, 5);
    for (const [path, object] of world.r2.objects) {
      assert.match(path, /^start\/[0-9a-f]{64}\/[a-z0-9]{8}$/);
      assert.ok(!path.includes(key));
      assert.equal(decodeURIComponent(object.customMetadata.business), WHO.business);
      assert.ok(object.customMetadata.name && object.customMetadata.kind && object.customMetadata.at);
    }
    const png = [...world.r2.objects.values()].find((o) => o.customMetadata.kind === "png");
    assert.deepEqual(png?.bytes, PNG);
    const view = await json(await send(call("/api/start/entry", { method: "GET", key })));
    assert.equal(view.files.length, 5);
  });

  test("a file name with folders or control characters is made plain", async () => {
    const { file } = await json(await upload(PNG, "C:\\pics\\..\\my\nlogo\u202e.png"));
    assert.equal(file.name, "my logo .png");
  });

  test("refuses other kinds, whatever they are called, and a PDF with active content", async () => {
    const bad: [Uint8Array, string][] = [
      [new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>"), "logo.png"],
      [bytes("GIF89a"), "logo.jpg"],
      [bytes("PK\u0003\u0004"), "logo.pdf"],
      [bytes("MZ"), "photo.jpg"],
      [pdf("/OpenAction << /S /JavaScript >>"), "menu.pdf"],
      [bytes("%PDF-1.4 no end"), "menu.pdf"],
      [new Uint8Array(0), "empty.png"],
    ];
    for (const [body, name] of bad) {
      const response = await upload(body, name);
      assert.equal(response.status, 400, name);
      assert.equal((await json(response)).message, REFUSED);
    }
    assert.equal(stored().length, 0);
  });

  test("refuses a PDF with more names than a real one could hold", async () => {
    const flood = new TextEncoder().encode(`%PDF-1.4\n${"/".repeat(600_000)}\n%%EOF\n`);
    const response = await upload(flood, "flood.pdf");
    assert.equal(response.status, 400);
    assert.equal((await json(response)).message, REFUSED);
    assert.equal((await upload(pdf("/a".repeat(1000)), "busy.pdf")).status, 200);
  });

  test("a name cut at 80 characters never splits one, and the file is kept", async () => {
    const response = await upload(PNG, `${"a".repeat(79)}\u{1F600}.png`);
    assert.equal(response.status, 200);
    assert.equal((await json(response)).file.name, "a".repeat(79));
  });

  test("refuses a file over 15 MB, by its declared length or its bytes", async () => {
    const big = bytes([0xff, 0xd8, 0xff], START_FILE_LIMITS.fileBytes + 1);
    const response = await upload(big, "big.jpg");
    assert.equal(response.status, 413);
    assert.equal((await json(response)).message, `That file is too big for me to take here. Email it to me instead. ${PUBLIC_EMAIL}`);
    assert.equal((await upload(JPEG, "a.jpg", { "content-length": String(START_FILE_LIMITS.fileBytes + 2000) })).status, 413);
    assert.equal(stored().length, 0);
    assert.equal((await upload(bytes([0xff, 0xd8, 0xff], START_FILE_LIMITS.fileBytes), "just.jpg")).status, 200);
  });

  test("with no public email, each refusal ends before the offer and names no other address", async () => {
    const quiet = createStartWorker(fixture, "");
    const refusal = async (body: Uint8Array, env = world.env) => (await json(await quiet.fetch(call("/api/start/file", { key, body, headers: { "x-file-name": "a" } }), env))).message;
    assert.equal(await refusal(bytes("GIF89a")), "I can't take that kind of file here.");
    assert.equal(await refusal(bytes([0xff, 0xd8, 0xff], START_FILE_LIMITS.fileBytes + 1)), "That file is too big for me to take here.");
    assert.equal(await refusal(PNG, { ...world.env, UPLOADS: undefined }), "I can't take files here.");
    for (let i = 0; i < 20; i++) assert.equal((await upload(PNG)).status, 200, String(i));
    assert.equal(await refusal(PNG), "That's the most I can take here.");
  });

  test("stops at 20 files a client", async () => {
    for (let i = 0; i < 20; i++) assert.equal((await upload(PNG)).status, 200, String(i));
    const response = await upload(PNG);
    assert.equal(response.status, 409);
    assert.equal((await json(response)).message, FULL);
    assert.equal(stored().length, 20);
  });

  test("stops at 150 MB a client", async () => {
    const hash = [...world.kv.data.keys()].find((k) => /^intake:[0-9a-f]{64}$/.test(k))!.slice(7);
    await world.r2.bucket.put(`start/${hash}/seeded01`, new Uint8Array(0));
    const list = world.r2.bucket.list.bind(world.r2.bucket);
    world.env.UPLOADS = Object.assign(Object.create(world.r2.bucket), {
      put: world.r2.bucket.put.bind(world.r2.bucket),
      list: async (options: R2ListOptions) => {
        const page = await list(options);
        return { ...page, objects: page.objects.map((o) => ({ key: o.key, size: START_FILE_LIMITS.bytesPerClient, uploaded: o.uploaded, customMetadata: o.customMetadata })) };
      },
    }) as R2Bucket;
    assert.equal((await upload(PNG)).status, 409);
  });

  const hashNow = () => [...world.kv.data.keys()].find((k) => /^intake:[0-9a-f]{64}$/.test(k))!.slice(7);
  const seed = async (prefix: string, count: number, at = new Date().toISOString()) => {
    for (let i = 0; i < count; i++) await world.r2.bucket.put(`${prefix}seed${String(i).padStart(4, "0")}`, new Uint8Array(1), { customMetadata: { at } });
  };
  /** The bucket with some of its calls replaced; the rest go to the fake. */
  const swap = (calls: Partial<Record<"list" | "put" | "delete", (...args: never[]) => Promise<unknown>>>) => {
    const { bucket } = world.r2;
    world.env.UPLOADS = { put: bucket.put.bind(bucket), get: bucket.get.bind(bucket), list: bucket.list.bind(bucket), delete: bucket.delete.bind(bucket), ...calls } as unknown as R2Bucket;
  };
  /** No put lands until every upload has reached its own, so all pass the first check and only the second can hold a cap. */
  const race = async (names = ["a.png", "b.png"], calls: Parameters<typeof swap>[0] = {}) => {
    const { bucket } = world.r2;
    let waiting = 0;
    let open = () => {};
    const gate = new Promise<void>((resolve) => (open = resolve));
    swap({
      ...calls,
      put: (async (...args: Parameters<R2Bucket["put"]>) => {
        if (++waiting === names.length) open();
        await gate;
        return bucket.put(...args);
      }) as never,
    });
    const answers = await Promise.all(names.map((name) => upload(PNG, name)));
    assert.equal(waiting, names.length, "every upload got past the first check");
    world.env.UPLOADS = bucket;
    return answers;
  };

  test("two uploads racing at the 20-file cap cannot both get past it", async () => {
    await seed(`start/${hashNow()}/`, 19);
    const answers = await race();
    assert.ok(stored().length <= 20, String(stored().length));
    for (const response of answers.filter((r) => r.status !== 200)) assert.equal((await json(response)).message, FULL);
    assert.ok(answers.some((r) => r.status === 409));
  });

  test("stops at 200 files a day for the whole site, counted in the bucket, racing or not", async () => {
    await seed("start/someone-else/", 199);
    await seed("start/yesterday/", 5, "2000-01-01T00:00:00.000Z");
    const answers = await race();
    assert.ok(stored().length <= 205, String(stored().length));
    assert.ok(answers.some((r) => r.status === 409));
    await seed("start/more/", 200);
    const response = await upload(PNG);
    assert.equal(response.status, 409);
    assert.equal((await json(response)).message, FULL);
  });

  test("two uploads racing at the 150 MB cap cannot both get past it", async () => {
    // The seeded file counts as all but 100 bytes of the cap: room for one 64-byte upload.
    await seed(`start/${hashNow()}/`, 1);
    const list = world.r2.bucket.list.bind(world.r2.bucket);
    const heavy = (async (options: R2ListOptions) => {
      const page = await list(options);
      return { ...page, objects: page.objects.map((o) => ({ key: o.key, uploaded: o.uploaded, customMetadata: o.customMetadata, size: o.key.includes("/seed") ? START_FILE_LIMITS.bytesPerClient - 100 : o.size })) };
    }) as never;
    const answers = await race(undefined, { list: heavy });
    assert.ok(answers.some((r) => r.status === 409));
    assert.ok(stored().length <= 2);
  });

  test("three uploads racing at 19 files take back only their own", async () => {
    await seed(`start/${hashNow()}/`, 19);
    await seed("start/someone-else/", 3);
    const answers = await race(["a.png", "b.png", "c.png"]);
    const kept = answers.filter((r) => r.status === 200).length;
    assert.ok(kept <= 1, String(kept));
    assert.equal(stored().length, 22 + kept);
    assert.equal(stored().filter((path) => path.includes("/seed")).length, 22);
  });

  test("a file over the cap that cannot be taken back is told to the client and to Grant like any other", async () => {
    await seed(`start/${hashNow()}/`, 19);
    const answers = await race(undefined, { delete: async () => Promise.reject(new Error("R2 down")) });
    assert.deepEqual(answers.map((r) => r.status), [200, 200]);
    assert.equal(stored().length, 21);
    const done = await json(await send(call("/api/start/files-done", { key, body: {} })));
    assert.equal(done.reported, 21);
    assert.ok(["a.png", "b.png"].every((name) => world.rows()[0].row[7].split("\n").includes(name)));
  });

  test("a file that is in is never said to be missing because the count after it failed", async () => {
    const list = world.r2.bucket.list.bind(world.r2.bucket);
    let counts = 0;
    swap({ list: (async (options: R2ListOptions) => (++counts === 2 ? Promise.reject(new Error("R2 down")) : list(options))) as never });
    assert.equal((await upload(PNG)).status, 200);
    assert.equal(stored().length, 1);
  });

  test("the caps count past the bucket's first page of 1,000", async () => {
    await seed("start/a-earlier/", 1100, "2000-01-01T00:00:00.000Z");
    await seed(`start/${hashNow()}/`, 20);
    assert.equal((await upload(PNG)).status, 409);
  });

  test("only after Send", async () => {
    key = (await json(await send(call("/api/start/begin", { body: { ...WHO, turnstileToken: "t" } })))).key;
    const response = await upload(PNG);
    assert.equal(response.status, 409);
    assert.equal((await json(response)).error, "not_sent");
    assert.equal((await send(call("/api/start/files-done", { key, body: {} }))).status, 409);
    assert.equal(stored().length, 0);
  });

  test("without the bucket, a plain line; a failed save, an honest error", async () => {
    world.r2.failPutOn.match = "start/";
    assert.equal((await upload(PNG)).status, 502);
    world.env.UPLOADS = undefined;
    assert.equal((await upload(PNG)).status, 503);
  });

  test("a quick second write of the entry does not lose the file", async () => {
    world.kv.failPuts = ["intake:"];
    assert.equal((await upload(PNG)).status, 200);
    const view = await json(await send(call("/api/start/entry", { method: "GET", key })));
    assert.equal(view.files.length, 1);
  });
});

describe("files-done", () => {
  test("appends one 'Files added' row and emails the names, once per file", async () => {
    await upload(PNG, "logo.png");
    await upload(JPEG, "van.jpg");
    const first = await json(await send(call("/api/start/files-done", { key, body: {} })));
    assert.deepEqual(first, { ok: true, reported: 2 });
    const [{ tab, row }] = world.rows();
    assert.equal(tab, "Questionnaires");
    assert.equal(row.length, 11);
    assert.deepEqual(row.slice(1, 5), ["Files added", WHO.business, WHO.firstName, WHO.email]);
    assert.deepEqual(row[7].split("\n").sort(), ["logo.png", "van.jpg"]);
    assert.deepEqual(row.slice(9), ["3", "production"]);
    const [email] = world.emails();
    assert.equal(email.subject, "Questionnaire files: Acme Roofing");
    const lines = email.text.split("\n");
    for (const line of ["- logo.png (PNG, 1 KB)", "- van.jpg (JPEG, 1 KB)", "Download them here (owner sign-in): https://hustonlogic.com/owner/start"]) assert.ok(lines.includes(line), line);

    world.calls.length = 0;
    assert.deepEqual(await json(await send(call("/api/start/files-done", { key, body: {} }))), { ok: true, reported: 0 });
    assert.equal(world.calls.length, 0);

    await upload(PNG, "second.png");
    await send(call("/api/start/files-done", { key, body: {} }));
    assert.equal(world.rows()[0].row[7], "second.png");
  });

  test("a flood of calls tells Grant once: a call that cannot take the claim sends nothing and is tried again", async () => {
    await upload(PNG);
    world.kv.failPuts = ["intake:reporting:"];
    assert.equal((await send(call("/api/start/files-done", { key, body: {} }))).status, 502);
    assert.equal(world.calls.length, 0);
    assert.deepEqual(await json(await send(call("/api/start/files-done", { key, body: {} }))), { ok: true, reported: 1 });
  });

  test("keeps the files unreported when neither the row nor the email goes", async () => {
    await upload(PNG);
    world.answers = { ...world.answers, sheets: 400, email: 400 };
    assert.equal((await send(call("/api/start/files-done", { key, body: {} }))).status, 502);
    world.answers = { ...world.answers, sheets: 200 };
    assert.deepEqual(await json(await send(call("/api/start/files-done", { key, body: {} }))), { ok: true, reported: 1 });
  });

  test("a send after files lists their names in the brief", async () => {
    await upload(PNG, "logo.png");
    world.calls.length = 0;
    world.kv.data.delete([...world.kv.data.keys()].find((k) => k.startsWith("intake:sends:")) ?? "");
    await send(call("/api/start/send", { key, body: { version: 3, answers: { do: "Roofs" }, who: WHO } }));
    assert.match(world.rows()[0].row[7], /Files added so far:\n"logo\.png"/);
  });
});

describe("a save and a send that overlap", () => {
  test("a save that read before the send and writes after it loses nothing the send wrote", async () => {
    key = (await json(await send(call("/api/start/begin", { body: { ...WHO, turnstileToken: "t" } })))).key;
    // Hold the save's own write until the send has answered.
    const put = world.kv.put.bind(world.kv);
    let release = () => {};
    let reached = () => {};
    const atWrite = new Promise<void>((resolve) => (reached = resolve));
    const gate = new Promise<void>((resolve) => (release = resolve));
    let held = false;
    world.kv.put = async (...args) => {
      if (!held) {
        held = true;
        reached();
        await gate;
      }
      return put(...args);
    };
    const saving = send(call("/api/start/save", { key, body: { version: 3, answers: { do: "Old" } } }));
    await atWrite;
    assert.equal((await send(call("/api/start/send", { key, body: { version: 3, answers: { do: "Roofs" }, who: WHO } }))).status, 200);
    release();
    assert.equal((await saving).status, 200);

    assert.equal((await json(await send(call("/api/start/entry", { method: "GET", key })))).sent.length, 1);
    assert.equal((await upload(PNG)).status, 200);
  });
});

describe("files Grant was never told about: reported on the client's next visit", () => {
  let later: Promise<unknown>[] = [];
  const ctx = { waitUntil: (work: Promise<unknown>) => void later.push(work), passThroughOnException: () => {} } as unknown as ExecutionContext;
  const settled = () => Promise.all(later.splice(0));
  const view = () => worker.fetch(call("/api/start/entry", { method: "GET", key }), world.env, ctx);
  const save = () => worker.fetch(call("/api/start/save", { key, body: { version: 3, answers: { do: "Roofs" } } }), world.env, ctx);
  /** Past the time the page's own tries take. */
  const age = () => {
    for (const object of world.r2.objects.values()) object.customMetadata.at = new Date(Date.now() - 600_000).toISOString();
  };
  beforeEach(() => {
    later = [];
  });

  for (const [name, visit] of [["entry", view], ["save", save]] as const) {
    test(`${name} sends the row and the email once, after it has answered`, async () => {
      await upload(PNG, "logo.png");
      age();
      // The answer must not wait on the Sheet or the email: both hang until it is in.
      const fetching = globalThis.fetch;
      let release = () => {};
      const gate = new Promise<void>((resolve) => (release = resolve));
      globalThis.fetch = (async (input, init) => {
        await gate;
        return fetching(input, init);
      }) as typeof fetch;
      assert.equal((await visit()).status, 200);
      assert.equal(world.emails().length, 0);
      release();
      await settled();
      assert.deepEqual(world.rows().map((r) => [r.row[1], r.row[7]]), [["Files added", "logo.png"]]);
      assert.equal(world.emails()[0].subject, "Questionnaire files: Acme Roofing");

      world.calls.length = 0;
      await visit();
      await settled();
      assert.deepEqual(await json(await send(call("/api/start/files-done", { key, body: {} }))), { ok: true, reported: 0 });
      assert.equal(world.calls.length, 0);
    });
  }

  test("two visits at once make one report", async () => {
    await upload(PNG);
    age();
    await view();
    await save();
    await view();
    await settled();
    assert.equal(world.emails().length, 1);
    assert.equal(world.rows().length, 1);
  });

  test("files just added are left to the page's own note", async () => {
    await upload(PNG);
    await view();
    await settled();
    assert.equal(world.calls.length, 0);
    assert.deepEqual(world.kv.entry().reported, []);
  });

  test("when neither goes, it waits two minutes and tries again on a later visit", async () => {
    await upload(PNG);
    age();
    world.answers = { ...world.answers, sheets: 400, email: 400 };
    await view();
    await settled();
    assert.deepEqual(world.kv.entry().reported, []);
    world.answers = { ...world.answers, sheets: 200, email: 200 };
    world.calls.length = 0;
    await view();
    await settled();
    assert.equal(world.calls.length, 0);
    world.kv.now += 121_000;
    await view();
    await settled();
    assert.equal(world.emails().length, 1);
    assert.equal(world.kv.entry().reported.length, 1);
  });

  test("the site's own dispatch hands the questionnaire its waitUntil", async () => {
    await upload(PNG);
    age();
    await handleApi(call("/api/start/entry", { method: "GET", key }), world.env, ctx);
    await settled();
    assert.equal(world.emails().length, 1);
  });
});
