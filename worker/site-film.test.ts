// The showcase film served in parts (worker/site-film.ts). A made-up file; no network.
import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import { isFilm, serveFilm } from "./site-film.ts";

const URL_ = "https://site.example.test/showcase/film/film-wide.mp4";
const FILE = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);
const ETAG = '"abc123"';
const KEPT = { "content-type": "video/mp4", "cache-control": "public, max-age=0, must-revalidate", etag: ETAG, "x-content-type-options": "nosniff", "content-security-policy": "default-src 'self'" };

/** Static files as Cloudflare serves them: the whole file whatever part is asked for. */
function assets() {
  const seen: Request[] = [];
  const fetch = async (input: RequestInfo | URL) => {
    const request = input as Request;
    seen.push(request);
    if (request.headers.get("if-none-match") === ETAG) return new Response(null, { status: 304, headers: { etag: ETAG } });
    if (!request.url.endsWith("film-wide.mp4")) return new Response("Not found", { status: 404 });
    return new Response(request.method === "HEAD" ? null : FILE.slice(), { headers: { ...KEPT, "content-length": "1000" } });
  };
  return { fetch: fetch as Fetcher["fetch"], seen };
}

const ask = (headers: Record<string, string> = {}, method = "GET", url = URL_) => serveFilm(new Request(url, { method, headers }), assets());
const bytesOf = async (response: Response) => new Uint8Array(await response.arrayBuffer());

function keepsHeaders(response: Response) {
  for (const [name, value] of Object.entries(KEPT)) assert.equal(response.headers.get(name), value, name);
  assert.equal(response.headers.get("accept-ranges"), "bytes");
}

async function isPart(range: string, first: number, last: number, more: Record<string, string> = {}) {
  const response = await ask({ range, ...more });
  assert.equal(response.status, 206, range);
  assert.equal(response.headers.get("content-range"), `bytes ${first}-${last}/1000`);
  assert.equal(response.headers.get("content-length"), String(last - first + 1));
  keepsHeaders(response);
  assert.deepEqual(await bytesOf(response), FILE.slice(first, last + 1), range);
}

async function isWhole(headers: Record<string, string>) {
  const response = await ask(headers);
  assert.equal(response.status, 200, JSON.stringify(headers));
  assert.equal(response.headers.get("content-range"), null);
  assert.equal(response.headers.get("content-length"), "1000");
  keepsHeaders(response);
  assert.deepEqual(await bytesOf(response), FILE);
}

describe("isFilm", () => {
  const is = (path: string, method = "GET") => isFilm(new Request(`https://site.example.test${path}`, { method }), path);

  test("GET and HEAD of the film's own files, and nothing else", () => {
    assert.ok(is("/showcase/film/film-wide.mp4"));
    assert.ok(is("/showcase/film/film-tall.webm", "HEAD"));
    assert.ok(!is("/showcase/film/film-wide.mp4", "POST"));
    for (const path of ["/showcase/film/poster-wide.webp", "/showcase/film/a/b.mp4", "/showcase/film/.mp4/x", "/other/film-wide.mp4", "/api/showcase/film/film-wide.mp4"]) assert.ok(!is(path), path);
  });
});

describe("serveFilm: one part", () => {
  test("from one byte to another, and Safari's first question", async () => {
    await isPart("bytes=100-299", 100, 299);
    await isPart("bytes=0-1", 0, 1);
  });

  test("open, to the end, and past the end", async () => {
    await isPart("bytes=0-", 0, 999);
    await isPart("bytes=990-", 990, 999);
    await isPart("bytes=900-5000", 900, 999);
  });

  test("the last bytes, also when more are asked for than there are", async () => {
    await isPart("bytes=-500", 500, 999);
    await isPart("bytes=-5000", 0, 999);
  });

  test("If-Range with this version's ETag", () => isPart("bytes=0-1", 0, 1, { "if-range": ETAG }));

  test("a part the file does not have is 416 with the file's size", async () => {
    for (const range of ["bytes=1000-", "bytes=1000-1001", "bytes=-0"]) {
      const response = await ask({ range });
      assert.equal(response.status, 416, range);
      assert.equal(response.headers.get("content-range"), "bytes */1000");
      assert.equal(response.headers.get("content-length"), "0");
      keepsHeaders(response);
      assert.equal((await bytesOf(response)).length, 0);
    }
  });
});

describe("serveFilm: the whole file", () => {
  test("no range", () => isWhole({}));

  test("several ranges, or one that is not well formed", async () => {
    for (const range of ["bytes=0-1,5-6", "bytes=-", "bytes=5-2", "bytes=a-b", "bytes 0-1", "items=0-1", ""]) await isWhole({ range });
  });

  test("If-Range that is not this version: another ETag, or a date", async () => {
    await isWhole({ range: "bytes=0-1", "if-range": '"older"' });
    await isWhole({ range: "bytes=0-1", "if-range": "Mon, 28 Dec 2026 00:00:00 GMT" });
  });

  test("HEAD answers with the file's headers and no body, whatever range it names", async () => {
    const response = await ask({ range: "bytes=0-1" }, "HEAD");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-length"), "1000");
    keepsHeaders(response);
    assert.equal((await bytesOf(response)).length, 0);
  });
});

describe("serveFilm: what the static files say stays", () => {
  test("not changed and not found pass through", async () => {
    assert.equal((await ask({ "if-none-match": ETAG, range: "bytes=0-1" })).status, 304);
    assert.equal((await ask({ range: "bytes=0-1" }, "GET", URL_.replace("wide", "none"))).status, 404);
  });

  test("the static files are asked for the whole file", async () => {
    const from = assets();
    await serveFilm(new Request(URL_, { headers: { range: "bytes=0-1", "if-range": ETAG, accept: "video/*" } }), from);
    assert.equal(from.seen.length, 1);
    assert.equal(from.seen[0]?.headers.get("range"), null);
    assert.equal(from.seen[0]?.headers.get("if-range"), null);
    assert.equal(from.seen[0]?.headers.get("accept"), "video/*");
  });

  test("a fault gives the plain file, and a log line that holds nothing of the request", async (t) => {
    const log = mock.method(console, "log", () => {});
    t.after(() => log.mock.restore());
    const from = assets();
    let calls = 0;
    const broken = {
      fetch: (async (request: Request) => {
        const response = await from.fetch(request);
        if (calls++ === 0) Object.defineProperty(response, "arrayBuffer", { value: () => Promise.reject(new Error("cut off")) });
        return response;
      }) as Fetcher["fetch"],
    };
    const response = await serveFilm(new Request(URL_, { headers: { range: "bytes=0-1" } }), broken);
    assert.equal(response.status, 200);
    assert.deepEqual(await bytesOf(response), FILE);
    assert.deepEqual(log.mock.calls.map((call) => call.arguments), [['{"event":"film_part_failed"}']]);
  });
});
