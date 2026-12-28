/**
 * The questionnaire's files (spec section 9): only after Send, judged by their first bytes with the upload inbox's own
 * checks, kept as sent under `start/<hash of the key>/`, and never public (worker/site-start-owner.ts serves them).
 */
import { START_FILE_LIMITS, type StartFile, type StartFileAnswer, type StartFilesDoneAnswer, type StartQuestions } from "../src/lib/start-types.ts";
import { sendEmail } from "./email.ts";
import { log, type Mode } from "./env.ts";
import { readBytes } from "./read-body.ts";
import type { StartEnv } from "./site-start-env.ts";
import { fail, json, refuseFile } from "./site-start-http.ts";
import { filesNote, FROM, sheetRow, sheetTab, SITE_EMAIL } from "./site-start-mail.ts";
import { readEntry, writeEntry, writeReported, type Entry } from "./site-start-store.ts";
import { appendRow } from "./site-sheets.ts";
import { detectKind } from "./uploads/kinds.ts";
import { cleanLabel } from "./uploads/names.ts";
import { checkPdf } from "./uploads/pdf.ts";

export const FILE_PREFIX = "start/";
/** The room a request has above the largest file, so a file just over is told so plainly. */
const BODY_SLACK = 1024;
/**
 * The PDF scan's work grows with its names, and a stranger can make a file that is nothing but them. Far above what a
 * real 15 MB PDF holds (its picture data gives about one stray slash in 256 bytes).
 */
const MAX_PDF_NAMES = 500_000;

function tooManyNames(bytes: Uint8Array): boolean {
  let names = 0;
  for (let i = 0; i < bytes.length; i++) if (bytes[i] === 0x2f && ++names > MAX_PDF_NAMES) return true;
  return false;
}

const decoded = (value: string | undefined): string => {
  try {
    return decodeURIComponent(value ?? "");
  } catch {
    return "";
  }
};

/** Every object under a prefix, with its details. */
export async function listObjects(bucket: R2Bucket, prefix: string): Promise<R2Object[]> {
  const out: R2Object[] = [];
  let cursor: string | undefined;
  for (;;) {
    const page = await bucket.list({ prefix, include: ["customMetadata"], ...(cursor ? { cursor } : {}) });
    out.push(...page.objects);
    if (!page.truncated) return out;
    cursor = page.cursor;
  }
}

export function fileOf(object: R2Object): StartFile & { business: string } {
  const meta = object.customMetadata ?? {};
  return {
    id: object.key.slice(object.key.lastIndexOf("/") + 1),
    name: decoded(meta.name) || "file",
    kind: (meta.kind ?? "pdf") as StartFile["kind"],
    bytes: object.size,
    at: meta.at ?? object.uploaded.toISOString(),
    business: decoded(meta.business),
  };
}

/** A client's files, oldest first. */
export async function listFiles(bucket: R2Bucket, hash: string): Promise<StartFile[]> {
  const files = (await listObjects(bucket, `${FILE_PREFIX}${hash}/`)).map((object) => {
    const { id, name, kind, bytes, at } = fileOf(object);
    return { id, name, kind, bytes, at };
  });
  return files.sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
}

const ID_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/** Eight characters of the alphabet, each as likely as the next: 64 divides 256, and a value past the alphabet is drawn again. */
export function newId(): string {
  let id = "";
  while (id.length < 8) {
    for (const byte of crypto.getRandomValues(new Uint8Array(16))) {
      const at = byte & 63;
      if (at < ID_ALPHABET.length && id.length < 8) id += ID_ALPHABET[at];
    }
  }
  return id;
}

export interface Stored {
  env: StartEnv;
  kv: KVNamespace;
  bucket: R2Bucket;
  hash: string;
  entry: Entry;
}

/**
 * What the bucket holds now: one client's files, and how many the whole site has taken today. The bucket is the record,
 * so no counter can fall behind it.
 */
async function holding(bucket: R2Bucket, hash: string): Promise<{ files: number; bytes: number; today: number }> {
  const all = await listObjects(bucket, FILE_PREFIX);
  const mine = all.filter((object) => object.key.startsWith(`${FILE_PREFIX}${hash}/`));
  const day = new Date(Date.now()).toISOString().slice(0, 10);
  return {
    files: mine.length,
    bytes: mine.reduce((sum, object) => sum + object.size, 0),
    today: all.filter((object) => fileOf(object).at.startsWith(day)).length,
  };
}

export async function addFile(request: Request, { kv, bucket, hash, entry }: Stored, publicEmail: string): Promise<Response> {
  if (entry.sent.length === 0) return fail("send_first");
  const limit = START_FILE_LIMITS.fileBytes;
  if (Number(request.headers.get("content-length") ?? "0") > limit + BODY_SLACK) return refuseFile("file_too_big", publicEmail);
  const body = await readBytes(request, limit + BODY_SLACK);
  if (body === null || body.length > limit) return refuseFile("file_too_big", publicEmail);

  const found = detectKind(body);
  if ("refused" in found || (found.kind === "pdf" && (tooManyNames(body) || !checkPdf(body, limit).ok))) {
    log("start_file_refused");
    return refuseFile("kind", publicEmail);
  }

  const { filesPerClient, bytesPerClient, filesPerDay } = START_FILE_LIMITS;
  const before = await holding(bucket, hash);
  if (before.files >= filesPerClient || before.bytes + body.length > bytesPerClient || before.today >= filesPerDay) {
    log("start_file_full");
    return refuseFile("full", publicEmail);
  }

  const given = decoded(request.headers.get("x-file-name")?.slice(0, 1000)).split(/[\\/]/).pop() ?? "";
  const file: StartFile = {
    id: newId(),
    name: cleanLabel(given, found.kind === "pdf" ? "pdf" : "photo"),
    kind: found.kind,
    bytes: body.length,
    at: new Date(Date.now()).toISOString(),
  };
  const path = `${FILE_PREFIX}${hash}/${file.id}`;
  try {
    await bucket.put(path, body, {
      customMetadata: { business: encodeURIComponent(entry.business), name: encodeURIComponent(file.name), kind: file.kind, bytes: String(file.bytes), at: file.at },
    });
  } catch {
    log("start_file_failed");
    return fail("file_failed");
  }
  // Counted again with this one in: uploads sent side by side all pass the check above. The one that looks last sees
  // every other, so a cap can refuse one too many. If the count or the taking back fails, the file is in, so the client
  // is told so and it is reported like any other: one over a cap is better than a file nobody was told about.
  try {
    const after = await holding(bucket, hash);
    if (after.files > filesPerClient || after.bytes > bytesPerClient || after.today > filesPerDay) {
      await bucket.delete(path);
      log("start_file_full");
      return refuseFile("full", publicEmail);
    }
  } catch {
    log("start_file_recount_failed");
  }
  // Renews the entry's 180 days. Read again first: the upload took time, and a save may have landed. A failed write loses
  // nothing, since the bucket is the record.
  const fresh = await readEntry(kv, hash);
  if (fresh) await writeEntry(kv, hash, fresh);
  return json(200, { ok: true, file } satisfies StartFileAnswer);
}

/** How old the newest file must be before a visit reports it: longer than the page's own three tries take. */
const SETTLE_MS = 120_000;
/** While this long, one visit's report keeps others off, and a failed one is not tried again. */
const CLAIM_TTL = 120;
const claimKey = (hash: string): string => `intake:reporting:${hash}`;

/**
 * Written before a report goes out. KV refuses a second write to one key within a second, so of a flood of calls only
 * one reports; the others are told to try again, and by then the files are marked.
 */
async function claimReport(kv: KVNamespace, hash: string): Promise<boolean> {
  try {
    await kv.put(claimKey(hash), "1", { expirationTtl: CLAIM_TTL });
    return true;
  } catch {
    log("start_report_claimed");
    return false;
  }
}

const unreported = (files: StartFile[], entry: Entry): StartFile[] => files.filter((file) => !entry.reported.includes(file.id));

/**
 * The "Files added" row and email for the files not yet reported: how many went in them, 0 when there was nothing new,
 * or null when neither went.
 */
async function report({ env, kv, hash, entry }: Stored, files: StartFile[], questions: StartQuestions, mode: Mode): Promise<number | null> {
  const fresh = unreported(files, entry);
  if (fresh.length === 0) return 0;
  if (!(await claimReport(kv, hash))) return null;

  const who = { business: entry.business, firstName: entry.firstName, email: entry.email };
  const at = new Date().toISOString();
  let saved = true;
  let notified = true;
  if (mode !== "development") {
    const row = sheetRow({ at, event: "Files added", who, questions, answers: entry.answers, brief: fresh.map((file) => file.name).join("\n"), version: entry.version, mode });
    saved = await appendRow(env.GOOGLE_SERVICE_ACCOUNT_KEY, env.GOOGLE_SHEET_ID, sheetTab(mode), row);
    notified = await sendEmail(env.RESEND_API_KEY, { from: FROM, to: SITE_EMAIL, replyTo: who.email, ...filesNote(who, fresh, mode, saved) }, `start-${crypto.randomUUID()}-files`, "start_files");
  }
  if (!saved && !notified) {
    log("start_capture_failed");
    return null;
  }
  await writeReported(kv, hash, files.map((file) => file.id));
  return fresh.length;
}

export async function filesDone(stored: Stored, questions: StartQuestions, mode: Mode): Promise<Response> {
  if (stored.entry.sent.length === 0) return fail("send_first");
  const reported = await report(stored, await listFiles(stored.bucket, stored.hash), questions, mode);
  return reported === null ? fail("broken") : json(200, { ok: true, reported } satisfies StartFilesDoneAnswer);
}

/**
 * The same report for files the page never managed to tell Grant about, run after a later visit has had its answer.
 * KV has no lock: the claim keeps visits seconds apart from reporting twice, which is as much as once per file needs.
 */
export async function reportMissed(stored: Stored, questions: StartQuestions, mode: Mode): Promise<void> {
  const { kv, bucket, hash, entry } = stored;
  if (entry.sent.length === 0) return;
  try {
    const files = await listFiles(bucket, hash);
    const fresh = unreported(files, entry);
    if (fresh.length === 0 || fresh.some((file) => Date.now() - Date.parse(file.at) < SETTLE_MS)) return;
    if (await kv.get(claimKey(hash))) return;
    await report(stored, files, questions, mode);
  } catch {
    log("start_report_failed");
  }
}
