/**
 * The client questionnaire at /start (FR-27): begin, entry, save, send, file and files-done under /api/start/. Design:
 * docs/superpowers/specs/2026-12-26-client-questionnaire-design.md. The layers are the contact form's, in its order:
 * mode, same origin, content type, size, rate limit (closed when its binding is missing), the shared rules, then the
 * route's own guard. The client's key travels in a header and is stored only as its SHA-256; no log line holds it, its
 * hash, an address or a client's words.
 */
import business from "../src/content/business.json" with { type: "json" };
import { honeypot } from "../src/content/contact-fields.ts";
import { startQuestions } from "../src/content/start.ts";
import { cleanAnswers, cleanWho, neededMissing, whoProblems } from "../src/lib/start-answers.ts";
import { buildBrief } from "../src/lib/start-brief.ts";
import {
  START_KEY_HEADER,
  type StartBeginAnswer,
  type StartEntryAnswer,
  type StartQuestions,
  type StartSaveAnswer,
  type StartSendAnswer,
  type StartWho,
} from "../src/lib/start-types.ts";
import { workerConfig } from "./config.ts";
import { sendEmail } from "./email.ts";
import { log, resolveMode, type Mode } from "./env.ts";
import { readBody } from "./read-body.ts";
import type { StartEnv } from "./site-start-env.ts";
import { addFile, filesDone, listFiles, reportMissed } from "./site-start-files.ts";
import { fail, json, refuseFile } from "./site-start-http.ts";
import { FROM, linkEmail, sendNote, sheetRow, sheetTab, SITE_EMAIL } from "./site-start-mail.ts";
import { looksLikeKey, markSent, newKey, readEntry, returnSendSlot, sha256, takeMailSlot, takeSendSlot, writeEntry, type Entry, type StoredEntry } from "./site-start-store.ts";
import { appendRow } from "./site-sheets.ts";
import { verifyTurnstile } from "./turnstile.ts";

export const START_ROUTE_PREFIX = "/api/start/";
const MAX_TOKEN_LENGTH = 2048;

const ROUTES = {
  begin: { method: "POST", maxBytes: 4 * 1024 },
  entry: { method: "GET", maxBytes: 0 },
  save: { method: "POST", maxBytes: 96 * 1024 },
  send: { method: "POST", maxBytes: 96 * 1024 },
  file: { method: "POST", maxBytes: 0 },
  "files-done": { method: "POST", maxBytes: 1024 },
} as const;
type Route = keyof typeof ROUTES;

interface Context {
  request: Request;
  env: StartEnv;
  url: URL;
  mode: Mode;
  questions: StartQuestions;
  /** Where a client is sent with a file this page does not take: the public email the site shows today. */
  publicEmail: string;
  /** null where nothing is stored: a preview, always, and local development without a namespace. */
  kv: KVNamespace | null;
  ip: string | null;
  /** Keeps work going after the answer is sent; absent where the runtime gives none. */
  later?: (work: Promise<unknown>) => void;
}

/** Only the site's own pages may call. A browser sends no Origin with a same-origin GET, so there it may be absent. */
function fromThisSite(request: Request, url: URL): boolean {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return false;
  return origin === url.origin || (origin === null && request.method === "GET");
}

/** True when every key is under the limit. A public door must not open when its limiter is gone. */
async function underLimit(limiter: RateLimit | undefined, keys: string[]): Promise<boolean> {
  if (!limiter) {
    log("start_rate_limit_binding_missing");
    return false;
  }
  for (const key of keys) {
    if (!(await limiter.limit({ key })).success) {
      log("start_rate_limited");
      return false;
    }
  }
  return true;
}

/** The body as an object holding only `allowed` keys, or the answer to send instead. */
async function readJson(request: Request, limit: number, allowed: readonly string[]): Promise<Record<string, unknown> | Response> {
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return fail("content_type");
  if (Number(request.headers.get("content-length") ?? "0") > limit) return fail("too_large");
  const text = await readBody(request, limit);
  if (text === null) return fail("too_large");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return fail("malformed");
  }
  if (typeof data !== "object" || data === null || Array.isArray(data) || Object.keys(data).some((key) => !allowed.includes(key))) return fail("malformed");
  return data as Record<string, unknown>;
}

/** The Turnstile check for the action "start": null when the person passed. */
async function notHuman({ env, url, mode, ip }: Context, token: unknown): Promise<Response | null> {
  if (!env.TURNSTILE_SECRET_KEY) {
    log("start_turnstile_config_missing");
    return fail("broken");
  }
  if (typeof token !== "string" || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    log("start_turnstile_token_missing");
    return fail("human");
  }
  const check = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, ip);
  if (check.unavailable) {
    log("start_turnstile_unavailable", { codes: check.errorCodes.join(",") });
    return fail("broken");
  }
  // Cloudflare's test keys (local development only) return no action and hostname "example.com".
  const strict = mode !== "development";
  const reason = !check.success ? "not_success" : strict && check.hostname !== url.hostname ? "hostname_mismatch" : strict && check.action !== "start" ? "action_mismatch" : null;
  if (!reason) return null;
  log("start_turnstile_failed", { reason, codes: check.errorCodes.join(",") });
  return fail("human");
}

const version = (given: unknown, questions: StartQuestions): number => (Number.isInteger(given) && (given as number) > 0 ? (given as number) : questions.version);

async function begin(ctx: Context): Promise<Response> {
  const { env, kv, mode, questions, ip } = ctx;
  const body = await readJson(ctx.request, ROUTES.begin.maxBytes, ["business", "firstName", "email", "turnstileToken", honeypot.name]);
  if (body instanceof Response) return body;
  if (!(await underLimit(env.START_RATE_LIMIT, [`ip:${ip ?? "unknown"}`]))) return fail("rate_limited");
  if (body[honeypot.name] !== undefined && body[honeypot.name] !== "") {
    log("start_honeypot_filled");
    return fail("malformed");
  }
  const who = cleanWho(body);
  const problems = whoProblems(who);
  if (problems.length > 0) return fail("who", { fields: problems });
  const refused = await notHuman(ctx, body.turnstileToken);
  if (refused) return refused;

  if (!kv) {
    if (mode === "production") {
      log("start_storage_missing");
      return fail("broken");
    }
    return json(200, { ok: true, key: null, emailed: false } satisfies StartBeginAnswer);
  }
  const key = newKey();
  const now = new Date().toISOString();
  const entry: StoredEntry = { v: 1, ...who, version: questions.version, answers: {}, createdAt: now, updatedAt: now };
  if (!(await writeEntry(kv, await sha256(key), entry))) return fail("broken");

  let emailed = false;
  if (mode === "development") log("start_dry_run");
  else if (await takeMailSlot(kv, who.email)) {
    const email = { from: FROM, to: who.email, replyTo: SITE_EMAIL, headers: { "Auto-Submitted": "auto-generated" }, ...linkEmail(key) };
    emailed = await sendEmail(env.RESEND_API_KEY, email, `start-${crypto.randomUUID()}-link`, "start_link");
  } else log("start_link_capped");
  return json(200, { ok: true, key, emailed } satisfies StartBeginAnswer);
}

/** A visit is when files Grant was never told about get reported, without making the visitor wait. */
function reportLater({ env, mode, questions, later }: Context, found: { kv: KVNamespace; hash: string; entry: Entry }): void {
  if (later && env.UPLOADS && found.entry.sent.length > 0) later(reportMissed({ env, bucket: env.UPLOADS, ...found }, questions, mode));
}

/** The entry the request's key opens, with the key's hash; the rate limit comes first. */
async function keyed(ctx: Context): Promise<{ kv: KVNamespace; hash: string; entry: Entry } | Response> {
  const key = ctx.request.headers.get(START_KEY_HEADER);
  const hash = looksLikeKey(key) ? await sha256(key) : null;
  // Per key, and per address too, so guessed keys cannot each get a fresh allowance.
  const limits = [...(hash ? [`key:${hash}`] : []), `ip:${ctx.ip ?? "unknown"}`];
  if (!(await underLimit(ctx.env.START_KEYED_RATE_LIMIT, limits))) return fail("rate_limited");
  const entry = hash && ctx.kv ? await readEntry(ctx.kv, hash) : null;
  if (!ctx.kv || !hash || !entry) {
    log("start_bad_key");
    return fail("no_key");
  }
  return { kv: ctx.kv, hash, entry };
}

async function view(ctx: Context): Promise<Response> {
  if (!ctx.kv) return fail("not_saved");
  const found = await keyed(ctx);
  if (found instanceof Response) return found;
  const { entry, hash } = found;
  const files = ctx.env.UPLOADS ? await listFiles(ctx.env.UPLOADS, hash) : [];
  reportLater(ctx, found);
  const who: StartWho = { business: entry.business, firstName: entry.firstName, email: entry.email };
  return json(200, { ok: true, who, version: entry.version, answers: entry.answers, updatedAt: entry.updatedAt, sent: entry.sent, files } satisfies StartEntryAnswer);
}

async function save(ctx: Context): Promise<Response> {
  if (!ctx.kv) return fail("not_saved");
  const body = await readJson(ctx.request, ROUTES.save.maxBytes, ["version", "answers", "who"]);
  if (body instanceof Response) return body;
  const found = await keyed(ctx);
  if (found instanceof Response) return found;
  const { kv, hash, entry } = found;

  // A change to a welcome box is taken only when it is usable; a half-typed one leaves the old value.
  const given = cleanWho(body.who);
  const unusable = whoProblems(given);
  const next: Entry = { ...entry, version: version(body.version, ctx.questions), answers: cleanAnswers(ctx.questions, body.answers), updatedAt: new Date().toISOString() };
  for (const box of ["business", "firstName", "email"] as const) if (!unusable.includes(box)) next[box] = given[box];
  if (!(await writeEntry(kv, hash, next))) return fail("not_saved");
  reportLater(ctx, { kv, hash, entry: next });
  return json(200, { ok: true, updatedAt: next.updatedAt } satisfies StartSaveAnswer);
}

async function send(ctx: Context): Promise<Response> {
  const { env, mode, questions, ip } = ctx;
  const body = await readJson(ctx.request, ROUTES.send.maxBytes, ["version", "answers", "who", "turnstileToken"]);
  if (body instanceof Response) return body;

  // With storage the key is the guard; without it (a preview) a fresh Turnstile token is.
  let found: { kv: KVNamespace; hash: string; entry: Entry } | null = null;
  if (ctx.kv) {
    const opened = await keyed(ctx);
    if (opened instanceof Response) return opened;
    found = opened;
  } else {
    if (mode === "production") return fail("broken");
    if (!(await underLimit(env.START_KEYED_RATE_LIMIT, [`ip:${ip ?? "unknown"}`]))) return fail("rate_limited");
  }

  const who = cleanWho(body.who);
  const answers = cleanAnswers(questions, body.answers);
  const missing = neededMissing(who, answers, questions);
  if (missing.length > 0) return fail("needed", { fields: missing });
  if (!found) {
    const refused = await notHuman(ctx, body.turnstileToken);
    if (refused) return refused;
  }

  const files = found && env.UPLOADS ? await listFiles(env.UPLOADS, found.hash) : [];
  const brief = buildBrief(who, answers, questions, files, { siteUrl: workerConfig.editor.siteUrl });
  const event = found && found.entry.sent.length > 0 ? "Updated" : "Submitted";
  const at = new Date().toISOString();
  const answered = version(body.version, questions);

  // A key opens this route without a fresh human check, so each questionnaire has so many sends: they spend Grant's
  // inbox, the Sheet and the email service the contact form shares. A refused send still keeps the answers.
  let slot: string | null = null;
  if (found) {
    const taken = await takeSendSlot(found.kv, found.hash);
    if ("mark" in taken) slot = taken.mark;
    else {
      log("start_send_capped");
      const kept = await writeEntry(found.kv, found.hash, { ...found.entry, ...who, version: answered, answers, updatedAt: at }, { retry: true });
      if (!kept) return fail("not_saved");
      return fail(taken.refused === "capped" ? "sends_capped" : "sends_too_soon", { updatedAt: at });
    }
  }

  if (mode === "development") log("start_dry_run");
  else {
    const row = sheetRow({ at, event, who, questions, answers, brief, version: answered, mode });
    const saved = await appendRow(env.GOOGLE_SERVICE_ACCOUNT_KEY, env.GOOGLE_SHEET_ID, sheetTab(mode), row);
    const note = { from: FROM, to: SITE_EMAIL, replyTo: who.email, ...sendNote(who, brief, event, mode, saved) };
    const notified = await sendEmail(env.RESEND_API_KEY, note, `start-${crypto.randomUUID()}-send`, "start_send");
    if (!saved && !notified) {
      log("start_capture_failed");
      if (found && slot) await returnSendSlot(found.kv, found.hash, slot);
      return fail("not_sent_on");
    }
    if (!notified) log("start_notify_failed");
  }

  let stored = false;
  let updatedAt = "";
  if (found) {
    // The mark first: it is what lets files in.
    stored = await markSent(found.kv, found.hash, at);
    const kept = await writeEntry(found.kv, found.hash, { ...found.entry, ...who, version: answered, answers, updatedAt: at }, { retry: true });
    if (kept) updatedAt = at;
  }
  // Files are offered only where there is a bucket and the entry says it was sent, since the file route checks that.
  return json(200, { ok: true, event, filesOffered: stored && Boolean(env.UPLOADS), updatedAt } satisfies StartSendAnswer);
}

/** The two file routes: there is nowhere to put a file without both the namespace and the bucket. */
async function file(ctx: Context, route: "file" | "files-done"): Promise<Response> {
  const bucket = ctx.env.UPLOADS;
  if (!ctx.kv || !bucket) return refuseFile("no_files", ctx.publicEmail);
  if (route === "files-done") {
    const body = await readJson(ctx.request, ROUTES[route].maxBytes, []);
    if (body instanceof Response) return body;
  }
  const found = await keyed(ctx);
  if (found instanceof Response) return found;
  const stored = { env: ctx.env, bucket, ...found };
  return route === "file" ? addFile(ctx.request, stored, ctx.publicEmail) : filesDone(stored, ctx.questions, ctx.mode);
}

export function createStartWorker(questions: StartQuestions, publicEmail: string) {
  return {
    async fetch(request: Request, env: StartEnv, execution?: ExecutionContext): Promise<Response> {
      const url = new URL(request.url);
      const name = url.pathname.slice(START_ROUTE_PREFIX.length);
      if (!url.pathname.startsWith(START_ROUTE_PREFIX) || !Object.hasOwn(ROUTES, name)) return fail("not_found");
      const route = name as Route;
      if (request.method !== ROUTES[route].method) return fail("method", {}, { allow: ROUTES[route].method });
      const mode = resolveMode(env.SITE_ENV, url.hostname);
      if (!mode) {
        log("config_invalid_mode");
        return fail("broken");
      }
      if (!fromThisSite(request, url)) {
        log("start_rejected_origin");
        return fail("origin");
      }
      // A preview never touches a namespace, even one bound to it by mistake: that would be the live one.
      const kv = mode === "preview" ? null : (env.EDITOR_KV ?? null);
      const ctx: Context = { request, env, url, mode, questions, publicEmail, kv, ip: request.headers.get("cf-connecting-ip") };
      if (execution) ctx.later = (work) => execution.waitUntil(work);
      try {
        if (route === "begin") return await begin(ctx);
        if (route === "entry") return await view(ctx);
        if (route === "save") return await save(ctx);
        if (route === "send") return await send(ctx);
        return await file(ctx, route);
      } catch {
        // Fixed words only: an error's own text can quote a key or what a client typed.
        log("start_error");
        return fail("broken");
      }
    },
  };
}

export default createStartWorker(startQuestions, business.email);
