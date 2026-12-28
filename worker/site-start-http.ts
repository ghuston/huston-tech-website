/** The answers and the plain lines of the questionnaire's routes. Every failure is `{ ok: false, error, message }`. */
import { startUi } from "../src/content/start.ts";
import type { StartFailure } from "../src/lib/start-types.ts";

const SECURITY_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "cross-origin-resource-policy": "same-origin",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
};

export function json(status: number, body: unknown, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...SECURITY_HEADERS, ...extra } });
}

const FAILURES = {
  not_found: [404, "rejected", "That didn't work. Refresh the page and try again."],
  method: [405, "rejected", "That didn't work. Refresh the page and try again."],
  origin: [403, "rejected", "That didn't work. Refresh the page and try again."],
  content_type: [415, "rejected", "That didn't work. Refresh the page and try again."],
  too_large: [413, "rejected", "That's more than I can take in one go. Shorten an answer and try again."],
  malformed: [400, "rejected", "That didn't work. Refresh the page and try again."],
  rate_limited: [429, "rate_limited", "That's a lot at once. Give it a minute and try again."],
  who: [400, "invalid", "Check your business name, first name and email."],
  needed: [400, "invalid", "I still need your business name, first name, email and what you do."],
  human: [403, "rejected", "I couldn't check that you're a person. Try again."],
  broken: [502, "failed", "Something went wrong on my end. Try again in a minute."],
  no_key: [401, "no_key", "That link doesn't open anything. It may have expired. Start again and your answers on this device come with you."],
  sends_capped: [429, "rate_limited", startUi.review.cappedToday],
  sends_too_soon: [429, "rate_limited", startUi.review.tooSoon],
  not_saved: [503, "failed", "Not saved yet. Your answers are still on this device."],
  not_sent_on: [502, "failed", "That didn't send. Your answers are safe. Try again in a minute."],
  send_first: [409, "not_sent", "Send your answers first, then add files."],
  file_failed: [502, "failed", "That file didn't arrive. Try it again."],
} as const;

/** The refusals that offer the site's public email. The owner can change it or take it off the site, so it is handed in, never written here. */
const FILE_REFUSALS = {
  no_files: [503, "no_files", "I can't take files here.", "Email them to me instead."],
  kind: [400, "kind", "I can't take that kind of file here.", "Email it to me instead."],
  file_too_big: [413, "too_big", "That file is too big for me to take here.", "Email it to me instead."],
  full: [409, "full", "That's the most I can take here.", "Email me the rest."],
} as const;

/** With no public email the line ends before the offer: nothing else is offered in its place. */
export function refuseFile(name: keyof typeof FILE_REFUSALS, publicEmail: string): Response {
  const [status, error, line, offer] = FILE_REFUSALS[name];
  return json(status, { ok: false, error, message: publicEmail ? `${line} ${offer} ${publicEmail}` : line } satisfies StartFailure);
}

export function fail(name: keyof typeof FAILURES, more: Pick<StartFailure, "fields" | "updatedAt"> = {}, extra: Record<string, string> = {}): Response {
  const [status, error, message] = FAILURES[name];
  return json(status, { ok: false, error, message, ...more } satisfies StartFailure, extra);
}
