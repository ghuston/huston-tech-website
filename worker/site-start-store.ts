/**
 * The questionnaire's KV entries and counters (EDITOR_KV, every key starting "intake:"). An entry is stored under the
 * SHA-256 of the client's key, so the key itself is never at rest.
 */
import type { StartAnswers, StartFile } from "../src/lib/start-types.ts";
import { log } from "./env.ts";

/** An entry lives this long after its last save, send or file. */
const ENTRY_TTL = 180 * 86_400;
const COUNTER_TTL = 2 * 86_400;
/** Link emails one address can get in a day, so the form cannot flood an inbox. */
const MAILS_PER_DAY = 3;

export interface Entry {
  v: 1;
  business: string;
  firstName: string;
  email: string;
  version: number;
  answers: StartAnswers;
  createdAt: string;
  updatedAt: string;
  sent: string[];
  /** A copy of the bucket's list, which is the record of what arrived. */
  files: StartFile[];
  /** Ids of the files already in a "Files added" row and email. */
  reported: string[];
}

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

export async function readEntry(kv: KVNamespace, hash: string): Promise<Entry | null> {
  const text = await kv.get(`intake:${hash}`);
  if (text === null) return null;
  try {
    const entry = JSON.parse(text) as Entry;
    return entry.v === 1 ? entry : null;
  } catch {
    log("start_entry_unreadable");
    return null;
  }
}

/** Whether the entry was written. Never throws: the caller decides what a failed write means. */
export async function writeEntry(kv: KVNamespace, hash: string, entry: Entry, { retry = false } = {}): Promise<boolean> {
  for (let attempt = 1; attempt <= (retry ? 2 : 1); attempt++) {
    if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, retryDelay.ms));
    try {
      await kv.put(`intake:${hash}`, JSON.stringify(entry), { expirationTtl: ENTRY_TTL });
      return true;
    } catch {
      log("start_kv_write_failed", { attempt });
    }
  }
  return false;
}

const today = (): string => new Date(Date.now()).toISOString().slice(0, 10);

/**
 * Takes one of an address's link emails for today. False when they are used up, and also when the count cannot be
 * written: an uncounted email is not sent.
 */
export async function takeMailSlot(kv: KVNamespace, email: string): Promise<boolean> {
  // A "+tag" reaches the same inbox, so it counts as the same address.
  const inbox = email.trim().toLowerCase().replace(/\+[^@]*@/, "@");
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

/** Files the whole site has taken today. A soft count: KV has no atomic increment. */
export async function filesToday(kv: KVNamespace): Promise<number> {
  return Number((await kv.get(`intake:day:${today()}`)) ?? "0");
}

export async function countFile(kv: KVNamespace, before: number): Promise<void> {
  try {
    await kv.put(`intake:day:${today()}`, String(before + 1), { expirationTtl: COUNTER_TTL });
  } catch {
    log("start_kv_write_failed", { attempt: 1 });
  }
}
