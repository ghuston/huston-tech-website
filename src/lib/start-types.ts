/**
 * The client questionnaire at /start: the shapes its question data, its answers and its routes share.
 * Import-free (types and plain constants only), so the browser, the brief builder and the Worker read one set.
 * Design: docs/superpowers/specs/2026-12-26-client-questionnaire-design.md.
 */

/** One thing to tap: a card, a chip or a radio. `id` is what is saved, so never reuse or rename one; bump the version instead. */
export interface StartOption {
  id: string;
  label: string;
}

/** A small extra box or chip row under a choice, shown for some picks (`when`) or always. */
export interface StartFollow {
  id: string;
  kind: "short" | "long" | "link" | "chips" | "date";
  label: string;
  /** Option ids that show it; left out means always. */
  when?: readonly string[];
  options?: readonly StartOption[];
  /** Adds "No passwords here, please." under the box. */
  noPasswords?: true;
}

interface ScreenBase {
  /** The answer's key. Stable. */
  id: string;
  chapter: 1 | 2 | 3 | 4 | 5;
  /** The words on the screen. */
  question: string;
  hint?: string;
  /** Only question 1a is needed (with the welcome's three boxes). Everything else is optional. */
  needed?: true;
  /** A short name for the review screen and the brief ("What they do"). */
  label: string;
  /** Which part of the brief the answer goes in. */
  brief: BriefPart;
}

export type BriefPart = "snapshot" | "vibe" | "things" | "sites" | "needs" | "facts" | "search" | "proof" | "assets" | "limits" | "words";

export type StartScreen =
  | (ScreenBase & { kind: "text"; size: "short" | "long"; micHint?: true; noPasswords?: true })
  | (ScreenBase & { kind: "choice"; options: readonly StartOption[]; follows?: readonly StartFollow[] })
  | (ScreenBase & { kind: "chips"; options: readonly StartOption[]; max?: number; ownWord?: string; follows?: readonly StartFollow[] })
  | (ScreenBase & { kind: "pair"; a: StartOption & { art: string }; b: StartOption & { art: string }; either: string })
  | (ScreenBase & { kind: "verdict"; art: string })
  | (ScreenBase & { kind: "swatches"; moods: readonly (StartOption & { colors: readonly string[] })[]; follows: readonly StartFollow[] })
  | (ScreenBase & { kind: "picks"; options: readonly (StartOption & { art: string; words: readonly string[] })[] })
  | (ScreenBase & { kind: "sites"; groups: readonly StartSiteGroup[]; reasons: readonly StartOption[] })
  | (ScreenBase & { kind: "list"; max: number; rowLabel: string; addLabel: string; fields: readonly StartFollow[] })
  | (ScreenBase & { kind: "facts"; fields: readonly StartFollow[] });

export interface StartSiteGroup {
  /** The flavor heading ("Clean and quiet"); the six samples have none. */
  heading?: string;
  sites: readonly { id: string; name: string; line: string; href: string; image?: { src: string; width: number; height: number } }[];
}

export interface StartChapter {
  number: 1 | 2 | 3 | 4 | 5;
  name: string;
  /** The one line that opens the chapter and says how much of it is optional. */
  opens: string;
  /** The one line of its closing moment. */
  closes: string;
}

export interface StartQuestions {
  version: number;
  chapters: readonly StartChapter[];
  screens: readonly StartScreen[];
}

/** What one screen's answer looks like when saved. A screen with no answer has no key at all. */
export type StartAnswer =
  | string /* text, picks (the option id), pair ("a" | "b" | "either"), verdict ("love" | "meh" | "no") */
  | { pick?: string; picks?: string[]; own?: string; more?: Record<string, string | string[]> } /* choice, chips, swatches */
  | Record<string, { verdict?: "like" | "no"; reasons?: string[]; note?: string }> /* sites, keyed by site id */
  | Record<string, string | string[]>[] /* list rows */
  | { fields: Record<string, string> } /* facts */;

export type StartAnswers = Record<string, StartAnswer>;

/** The welcome screen's three boxes. They live beside the answers, not in them. */
export interface StartWho {
  business: string;
  firstName: string;
  email: string;
}

export interface StartFile {
  id: string;
  name: string;
  kind: "jpeg" | "png" | "webp" | "heic" | "pdf";
  bytes: number;
  at: string;
}

/** Length caps, in characters. The brief's size bound is computed from these (src/lib/start-brief.test.ts). */
export const START_CAPS = { long: 1200, short: 300, note: 240, link: 300, own: 40, business: 100, firstName: 60, email: 254 } as const;

/** Files after Send (spec section 9). */
export const START_FILE_LIMITS = { fileBytes: 15_000_000, filesPerClient: 20, bytesPerClient: 150_000_000, filesPerDay: 200 } as const;

/** The header that carries the key. Never a query string. */
export const START_KEY_HEADER = "X-Start-Key";

/** What each route takes and answers. The browser and the Worker both import these, so a drift is a type error. */
export interface StartEntryView {
  who: StartWho;
  version: number;
  answers: StartAnswers;
  updatedAt: string;
  sent: string[];
  files: StartFile[];
}
/** Every failure, on every route: `message` is a plain line for the screen. `updatedAt` comes with a refused send whose answers were stored. */
export type StartFailure = { ok: false; error: string; message: string; fields?: readonly string[]; updatedAt?: string };
export type StartBeginBody = StartWho & { turnstileToken: string; company_fax?: string };
export type StartBeginAnswer = { ok: true; key: string | null; emailed: boolean };
/** The entry's fields sit beside `ok`, not in an object of their own. */
export type StartEntryAnswer = { ok: true } & StartEntryView;
export type StartSaveBody = { version: number; answers: StartAnswers; who?: Partial<StartWho> };
export type StartSaveAnswer = { ok: true; updatedAt: string };
export type StartSendBody = StartSaveBody & { who: StartWho; turnstileToken?: string };
/** `updatedAt` is the stored entry's new stamp, "" when nothing was stored. */
export type StartSendAnswer = { ok: true; event: "Submitted" | "Updated"; filesOffered: boolean; updatedAt: string };
export type StartFileAnswer = { ok: true; file: StartFile };
export type StartFilesDoneAnswer = { ok: true; reported: number };
