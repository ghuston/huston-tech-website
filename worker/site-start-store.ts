/**
 * The questionnaire's KV entries and counters (EDITOR_KV, every key starting "intake:"). An entry is stored under the
 * SHA-256 of the client's key, so the key itself is never at rest.
 */
import type { StartAnswers } from "../src/lib/start-types.ts";
import { log } from "./env.ts";

/** An entry lives this long after its last save, send or file. */
const ENTRY_TTL = 180 * 86_400;
const COUNTER_TTL = 2 * 86_400;
/** One questionnaire can send this often in any 24 hours (the first and five updates), and this far apart. */
const SENDS_PER_DAY = 6;
const SEND_GAP_MS = 30_000;
/** Link emails one address can get in a day, so the form cannot flood an inbox. */
const MAILS_PER_DAY = 3;

/**
 * What a save may rewrite. A save reads this, changes it and writes it back, so nothing another route owns is in it: a
 * save that read before a Send and wrote after it would otherwise take the Send's mark away.
 */
export interface StoredEntry {
  v: 1;
  business: string;
  firstName: string;
  email: string;
  version: number;
  answers: StartAnswers;
  createdAt: string;
  updatedAt: string;
}

/**
 * The entry with its two marks, each under a key of its own with one writer: `intake:sent:<hash>` (only send) and
 * `intake:reported:<hash>` (only the file report). The files themselves are recorded by the bucket alone. Send also
 * keeps `intake:sends:<hash>`, the times it has sent in the last day, for its cap.
 */
export interface Entry extends StoredEntry {
  sent: string[];
  /** Ids of the files already in a "Files added" row and email. */
  reported: string[];
}

/** Far longer than the entry lives, so a mark cannot run out under an entry that saves keep alive. It holds no words. */
const MARK_TTL = 730 * 86_400;

/** KV takes one write per key per second; a send waits this long before its one retry. Tests set it to 0. */
export const retryDelay = { ms: 1100 };

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** 32 random bytes as 43 URL-safe letters. */
export function newKey(): string {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const looksLikeKey = (value: string | null): value is string => value !== null && /^[A-Za-z0-9_-]{43}$/.test(value);

async function readList(kv: KVNamespace, key: string): Promise<string[]> {
  try {
    const list: unknown = JSON.parse((await kv.get(key)) ?? "[]");
    return Array.isArray(list) ? (list as string[]) : [];
  } catch {
    log("start_entry_unreadable");
    return [];
  }
}

export async function readEntry(kv: KVNamespace, hash: string): Promise<Entry | null> {
  const text = await kv.get(`intake:${hash}`);
  if (text === null) return null;
  try {
    const entry = JSON.parse(text) as StoredEntry;
    if (entry.v !== 1) return null;
    return { ...entry, sent: await readList(kv, `intake:sent:${hash}`), reported: await readList(kv, `intake:reported:${hash}`) };
  } catch {
    log("start_entry_unreadable");
    return null;
  }
}

/** Whether the value was written. Never throws: the caller decides what a failed write means. */
async function write(kv: KVNamespace, key: string, value: unknown, ttl: number, retry: boolean): Promise<boolean> {
  for (let attempt = 1; attempt <= (retry ? 2 : 1); attempt++) {
    if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, retryDelay.ms));
    try {
      await kv.put(key, JSON.stringify(value), { expirationTtl: ttl });
      return true;
    } catch {
      log("start_kv_write_failed", { attempt });
    }
  }
  return false;
}

/** Writes the entry, renewing its 180 days. The marks are left as they are, whatever the object given holds. */
export function writeEntry(kv: KVNamespace, hash: string, entry: StoredEntry, { retry = false } = {}): Promise<boolean> {
  const { v, business, firstName, email, version, answers, createdAt, updatedAt } = entry;
  return write(kv, `intake:${hash}`, { v, business, firstName, email, version, answers, createdAt, updatedAt }, ENTRY_TTL, retry);
}

/** Send's mark. */
export async function markSent(kv: KVNamespace, hash: string, at: string): Promise<boolean> {
  return write(kv, `intake:sent:${hash}`, [...(await readList(kv, `intake:sent:${hash}`)), at], MARK_TTL, true);
}

/** The file report's mark. */
export const writeReported = (kv: KVNamespace, hash: string, ids: string[]): Promise<boolean> => write(kv, `intake:reported:${hash}`, ids, MARK_TTL, true);

const today = (): string => new Date(Date.now()).toISOString().slice(0, 10);

/**
 * Takes one of an address's link emails for today. False when they are used up, and also when the count cannot be
 * written: an uncounted email is not sent.
 */
export async function takeMailSlot(kv: KVNamespace, email: string): Promise<boolean> {
  // A "+tag" reaches the same inbox, so it counts as the same address. Gmail also ignores dots, and has two domains.
  const tagless = email.trim().toLowerCase().replace(/\+[^@]*@/, "@");
  const inbox = tagless.replace(/^([^@]*)@(?:gmail|googlemail)\.com$/, (_, name: string) => `${name.replaceAll(".", "")}@gmail.com`);
  const key = `intake:mail:${await sha256(inbox)}:${today()}`;
  const used = Number((await kv.get(key)) ?? "0");
  if (used >= MAILS_PER_DAY) return false;
  try {
    await kv.put(key, String(used + 1), { expirationTtl: COUNTER_TTL });
    return true;
  } catch {
    log("start_kv_write_failed", { attempt: 1 });
    return false;
  }
}

const sendsKey = (hash: string): string => `intake:sends:${hash}`;
const recentSends = async (kv: KVNamespace, hash: string): Promise<string[]> =>
  (await readList(kv, sendsKey(hash))).filter((at) => Date.now() - Date.parse(at) < 86_400_000);

/**
 * Takes one of a questionnaire's sends, before anything goes out, and returns its mark. Refused when they are used up,
 * or for half a minute when the last one was too recent or the count cannot be written: an uncounted send is not made.
 */
export async function takeSendSlot(kv: KVNamespace, hash: string): Promise<{ mark: string } | { refused: "capped" | "too_soon" }> {
  const recent = await recentSends(kv, hash);
  const last = Date.parse(recent[recent.length - 1] ?? "");
  if (recent.length >= SENDS_PER_DAY) return { refused: "capped" };
  if (Date.now() - last < SEND_GAP_MS) return { refused: "too_soon" };
  const mark = new Date(Date.now()).toISOString();
  return (await write(kv, sendsKey(hash), [...recent, mark], COUNTER_TTL, false)) ? { mark } : { refused: "too_soon" };
}

/** Gives a send back when it reached nobody, so trying again is not counted against the client. */
export async function returnSendSlot(kv: KVNamespace, hash: string, mark: string): Promise<void> {
  await write(kv, sendsKey(hash), (await recentSends(kv, hash)).filter((at) => at !== mark), COUNTER_TTL, true);
}
