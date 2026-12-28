// Test helper for the questionnaire's routes: a KV with expiry, the uploads' fake R2, a recorded fetch (Turnstile, Google,
// Resend) and a fixture question set. Nothing leaves the process.
import assert from "node:assert/strict";
import type { StartQuestions } from "../src/lib/start-types.ts";
import type { StartEnv } from "./site-start-env.ts";
import { resetTokenCache } from "./site-sheets.ts";
import { createFakeR2, type FakeR2 } from "./uploads/fake-r2.ts";

export const SITE = "https://hustonlogic.com";
export const IP = "203.0.113.9";
export const WHO = { business: "Acme Roofing", firstName: "Adaline", email: "ada@example.org" };
/** Stands in for the public email, which the owner can change at any time (src/settings/owner-writable.ts). */
export const PUBLIC_EMAIL = "hello@example.test";
export const SECRET_WORDS = "We patch leaky roofs in the rain.";

const base = { chapter: 1 as const, question: "Q" };
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- parsed JSON of whatever shape the test then asserts.
export type Loose = Record<string, any>;

export const fixture: StartQuestions = {
  version: 3,
  chapters: [],
  screens: [
    { ...base, id: "do", kind: "text", size: "long", needed: true, label: "What they do", brief: "snapshot" },
    { ...base, id: "site", kind: "choice", label: "Website now", brief: "needs", options: [{ id: "yes", label: "Yes" }], follows: [{ id: "url", kind: "link", label: "Its address", when: ["yes"] }] },
    { ...base, id: "facts", kind: "facts", label: "The facts", brief: "facts", fields: [{ id: "phone", kind: "short", label: "Phone" }] },
  ],
};

export class FakeKv {
  data = new Map<string, { value: string; expires: number | null }>();
  puts: { key: string; ttl?: number }[] = [];
  now = Date.UTC(2027, 0, 1);
  /** A put whose key matches throws, as KV does past one write per key per second. Each entry is used once. */
  failPuts: string[] = [];
  async get(key: string): Promise<string | null> {
    const entry = this.data.get(key);
    if (!entry || (entry.expires !== null && this.now >= entry.expires)) return null;
    return entry.value;
  }
  async put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void> {
    const failing = this.failPuts.findIndex((match) => key.startsWith(match));
    if (failing >= 0) {
      this.failPuts.splice(failing, 1);
      throw new Error("429 Too Many Requests");
    }
    this.puts.push({ key, ttl: options?.expirationTtl });
    this.data.set(key, { value, expires: options?.expirationTtl ? this.now + options.expirationTtl * 1000 : null });
  }
  /** The one stored questionnaire, parsed. */
  entry(): Loose {
    const found = [...this.data].filter(([key]) => /^intake:[0-9a-f]{64}$/.test(key));
    assert.equal(found.length, 1);
    const [key, { value }] = found[0];
    const mark = (name: string): string[] => JSON.parse(this.data.get(key.replace("intake:", `intake:${name}:`))?.value ?? "[]") as string[];
    return { ...(JSON.parse(value) as Loose), sent: mark("sent"), reported: mark("reported") };
  }
}

export interface World {
  kv: FakeKv;
  r2: FakeR2;
  env: StartEnv;
  calls: { url: string; json: Loose | null }[];
  logs: string[];
  limits: { begin: string[]; keyed: string[] };
  /** Change these to make a service fail or Turnstile say something else. */
  answers: { turnstile: Record<string, unknown>; sheets: number; email: number };
  emails(): Loose[];
  rows(): { tab: string; row: string[] }[];
  restore(): void;
}

const SHEETS = "https://sheets.googleapis.com";
let serviceAccountKey = "";

async function serviceAccount(): Promise<string> {
  if (serviceAccountKey) return serviceAccountKey;
  const pair = (await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const der = Buffer.from((await crypto.subtle.exportKey("pkcs8", pair.privateKey)) as ArrayBuffer).toString("base64");
  serviceAccountKey = JSON.stringify({ client_email: "writer@test.iam.gserviceaccount.com", private_key: `-----BEGIN PRIVATE KEY-----\n${der}\n-----END PRIVATE KEY-----\n` });
  return serviceAccountKey;
}

export async function makeWorld(overrides: Partial<StartEnv> = {}): Promise<World> {
  const realFetch = globalThis.fetch;
  const realLog = console.log;
  const kv = new FakeKv();
  const r2 = createFakeR2();
  const world: World = {
    kv,
    r2,
    calls: [],
    logs: [],
    limits: { begin: [], keyed: [] },
    answers: { turnstile: { success: true, hostname: "hustonlogic.com", action: "start" }, sheets: 200, email: 200 },
    env: {
      SITE_ENV: "production",
      RESEND_API_KEY: "re_test",
      TURNSTILE_SECRET_KEY: "turnstile-test-secret",
      GOOGLE_SERVICE_ACCOUNT_KEY: await serviceAccount(),
      GOOGLE_SHEET_ID: "sheet-123",
      EDITOR_KV: kv as unknown as KVNamespace,
      UPLOADS: r2.bucket,
      START_RATE_LIMIT: { limit: async ({ key }) => (world.limits.begin.push(key), { success: true }) },
      START_KEYED_RATE_LIMIT: { limit: async ({ key }) => (world.limits.keyed.push(key), { success: true }) },
      ...overrides,
    },
    emails: () => world.calls.filter((c) => c.url === "https://api.resend.com/emails").map((c) => c.json as Loose),
    rows: () =>
      world.calls
        .filter((c) => new URL(c.url).origin === SHEETS)
        .map((c) => ({ tab: decodeURIComponent(c.url.split("/values/")[1].split(":append")[0]).split("!")[0], row: (c.json as { values: string[][] }).values[0] })),
    restore: () => {
      globalThis.fetch = realFetch;
      console.log = realLog;
    },
  };
  resetTokenCache();
  const reply = (status: number, body: unknown): Response => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input);
    let json: Loose | null = null;
    if (typeof init.body === "string") {
      try {
        json = JSON.parse(init.body) as Loose;
      } catch {
        json = null;
      }
    }
    world.calls.push({ url, json });
    const { origin, pathname } = new URL(url);
    if (origin === "https://challenges.cloudflare.com" && pathname === "/turnstile/v0/siteverify") return reply(200, world.answers.turnstile);
    if (origin === "https://oauth2.googleapis.com" && pathname === "/token") return reply(200, { access_token: "t", expires_in: 3600 });
    if (origin === SHEETS) return reply(world.answers.sheets, {});
    if (url === "https://api.resend.com/emails") return reply(world.answers.email, { id: "e" });
    throw new Error(`Unexpected fetch: ${url}`);
  }) as typeof fetch;
  console.log = (...args: unknown[]) => world.logs.push(args.join(" "));
  return world;
}

/** A browser's request from the site's own page. `body` is sent as JSON unless it is already bytes. */
export function call(path: string, { method = "POST", key, body, headers = {}, origin = SITE, url = SITE }: { method?: string; key?: string; body?: unknown; headers?: Record<string, string>; origin?: string | null; url?: string } = {}): Request {
  const bytes = body instanceof Uint8Array;
  return new Request(`${url}${path}`, {
    method,
    headers: {
      ...(origin === null ? {} : { origin }),
      "sec-fetch-site": "same-origin",
      "cf-connecting-ip": IP,
      ...(body === undefined ? {} : { "content-type": bytes ? "application/octet-stream" : "application/json" }),
      ...(key === undefined ? {} : { "x-start-key": key }),
      ...headers,
    },
    body: body === undefined ? undefined : bytes ? (body as Uint8Array<ArrayBuffer>) : JSON.stringify(body),
  });
}

export const json = async (response: Response): Promise<Loose> => (await response.json()) as Loose;
