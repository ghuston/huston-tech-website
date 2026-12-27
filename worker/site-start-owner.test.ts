// The owner page for the questionnaire's files (spec section 9): refused without the sign-in, listed by business, sent
// as a sandboxed download. The Access token is signed here with a throwaway key; nothing is fetched from Cloudflare.
import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";
import { workerConfig, type WorkerConfig } from "./config.ts";
import { resetAccessKeyCache } from "./editor/access.ts";
import type { StartEnv } from "./site-start-env.ts";
import { handleStartOwner, isStartOwnerPath } from "./site-start-owner.ts";
import { createFakeR2, type FakeR2 } from "./uploads/fake-r2.ts";

const HASH = "a".repeat(64);
const OTHER = "b".repeat(64);
const config: WorkerConfig = { ...workerConfig, editor: { ...workerConfig.editor, ownerEmails: ["owner@example.test"], access: { teamDomain: "team", aud: "aud-1" } } };

const b64 = (value: unknown): string => Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url");
let r2: FakeR2;
let env: StartEnv;
let keys: CryptoKeyPair;
let certs: typeof fetch;
let limited: string[];

async function token(email = "owner@example.test"): Promise<string> {
  const head = `${b64({ alg: "RS256", kid: "k1" })}.${b64({ iss: "https://team.cloudflareaccess.com", aud: ["aud-1"], exp: Math.floor(Date.now() / 1000) + 600, email })}`;
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", keys.privateKey, new TextEncoder().encode(head));
  return `${head}.${Buffer.from(signature).toString("base64url")}`;
}

async function get(path: string, email: string | null = "owner@example.test", method = "GET"): Promise<Response> {
  const headers: Record<string, string> = email === null ? {} : { "cf-access-jwt-assertion": await token(email) };
  const url = new URL(`https://hustonlogic.com${path}`);
  return handleStartOwner(new Request(url, { method, headers }), env, url, config, certs);
}

const meta = (business: string, name: string, kind: string, at: string, bytes: string) => ({ business: encodeURIComponent(business), name: encodeURIComponent(name), kind, at, bytes });

beforeEach(async () => {
  resetAccessKeyCache();
  keys = (await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const jwk = await crypto.subtle.exportKey("jwk", keys.publicKey);
  certs = (async () => new Response(JSON.stringify({ keys: [{ ...jwk, kid: "k1" }] }))) as unknown as typeof fetch;
  r2 = createFakeR2();
  limited = [];
  env = { UPLOADS: r2.bucket, EDITOR_RATE_LIMIT: { limit: async ({ key }) => (limited.push(key), { success: true }) } };
  await r2.bucket.put(`start/${HASH}/logo0001`, new Uint8Array([1, 2, 3]), { customMetadata: meta("Acme <Roofs> & Co", 'My "logo".png', "png", "2027-01-02T00:00:00.000Z", "3") });
  await r2.bucket.put(`start/${OTHER}/menu0001`, new Uint8Array(2048), { customMetadata: meta("Bravo Bakery", "Menú 2027", "pdf", "2027-01-03T00:00:00.000Z", "2048") });
  await r2.bucket.put("inbox/abc/file", new Uint8Array([9]), { customMetadata: { name: "private-inbox-item" } });
});

test("only the owner's own paths", () => {
  for (const path of ["/owner/start", "/owner/start/file/x/y"]) assert.ok(isStartOwnerPath(path), path);
  for (const path of ["/owner", "/owner/starting", "/start"]) assert.ok(!isStartOwnerPath(path), path);
});

describe("without the owner sign-in nothing is shown", () => {
  for (const path of ["/owner/start", `/owner/start/file/${HASH}/logo0001`]) {
    test(path, async () => {
      assert.equal((await get(path, null)).status, 401);
      const other = await get(path, "someone@example.test");
      assert.equal(other.status, 403);
      assert.ok(!(await other.text()).includes("Acme"));
      assert.equal(limited.length, 0);
    });
  }
});

describe("the list", () => {
  test("shows each business's files, escaped, and nothing from the upload inbox", async () => {
    const response = await get("/owner/start");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    assert.match(response.headers.get("content-security-policy") ?? "", /^default-src 'none'/);
    const page = await response.text();
    assert.ok(page.includes("Acme &lt;Roofs&gt; &amp; Co"));
    assert.ok(page.includes("My &quot;logo&quot;.png"));
    assert.ok(page.includes(`href="/owner/start/file/${HASH}/logo0001"`));
    assert.ok(page.indexOf("Bravo Bakery") < page.indexOf("Acme"), "newest first");
    assert.ok(page.includes("PDF") && page.includes("2 KB") && page.includes("2027-01-03"));
    assert.ok(!page.includes("private-inbox-item"));
    assert.equal(limited.length, 1);
  });

  test("says so when there is nothing", async () => {
    env.UPLOADS = createFakeR2().bucket;
    assert.ok((await (await get("/owner/start")).text()).includes("No files yet."));
    env.UPLOADS = undefined;
    assert.equal((await get("/owner/start")).status, 200);
  });

  test("is rate limited, and takes GET only", async () => {
    env.EDITOR_RATE_LIMIT = { limit: async () => ({ success: false }) };
    assert.equal((await get("/owner/start")).status, 429);
    assert.equal((await get(`/owner/start/file/${HASH}/logo0001`)).status, 429);
    env.EDITOR_RATE_LIMIT = undefined;
    assert.equal((await get("/owner/start", "owner@example.test", "POST")).status, 405);
  });
});

describe("a download", () => {
  test("is always an attachment with the sandbox policy and no sniffing", async () => {
    const response = await get(`/owner/start/file/${HASH}/logo0001`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-disposition"), `attachment; filename="My logo.png"; filename*=UTF-8''My%20%22logo%22.png`);
    assert.equal(response.headers.get("content-security-policy"), "default-src 'none'; sandbox");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("content-type"), "image/png");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), new Uint8Array([1, 2, 3]));
    const pdf = await get(`/owner/start/file/${OTHER}/menu0001`);
    assert.equal(pdf.headers.get("content-disposition"), `attachment; filename="Men_ 2027.pdf"; filename*=UTF-8''Men%C3%BA%202027.pdf`);
  });

  test("an unknown or malformed address is a plain 404 and reaches nothing outside the questionnaire's files", async () => {
    for (const path of [`/owner/start/file/${HASH}/nothing1`, "/owner/start/file/inbox/abc", `/owner/start/file/${HASH}/../x`, "/owner/start/other", "/owner/start/file/"]) {
      assert.equal((await get(path)).status, 404, path);
    }
  });
});
