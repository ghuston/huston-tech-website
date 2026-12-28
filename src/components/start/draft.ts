/** What the browser keeps under `hl-start`, so nothing typed is lost and a closed tab resumes where it was. */
import type { StartAnswers, StartFile, StartWho } from "@/lib/start-types";

const STORAGE_KEY = "hl-start";

export type Draft = {
  v: 1;
  key: string | null;
  /** True once the welcome has been passed. */
  begun: boolean;
  who: StartWho;
  answers: StartAnswers;
  updatedAt: string;
  /** The server's `updatedAt` this draft was last based on; "" when it never has been. */
  base: string;
  /** True once the review has been on screen. */
  seenReview: boolean;
  /** The step the client was on. */
  at: string;
  /** Changes the Worker has not taken yet. */
  dirty: boolean;
  sent: string[];
  files: StartFile[];
  filesOffered: boolean;
};

export const emptyDraft: Draft = {
  v: 1,
  key: null,
  begun: false,
  who: { business: "", firstName: "", email: "" },
  answers: {},
  updatedAt: "",
  base: "",
  seenReview: false,
  at: "welcome",
  dirty: false,
  sent: [],
  files: [],
  filesOffered: false,
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function loadDraft(): Draft | null {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!isRecord(raw) || raw.v !== 1 || !isRecord(raw.who) || !isRecord(raw.answers)) return null;
    const stored = raw as Partial<Draft>;
    return {
      ...emptyDraft,
      ...stored,
      who: { ...emptyDraft.who, ...stored.who },
      sent: Array.isArray(stored.sent) ? stored.sent : [],
      files: Array.isArray(stored.files) ? stored.files : [],
    };
  } catch {
    return null;
  }
}

export function storeDraft(draft: Draft): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Storage blocked or full: the answers still live in the tab and on the Worker.
  }
}

const KEY_RE = /^[A-Za-z0-9_-]{20,100}$/;

/** The key from `#k=<key>`, or null. */
export function keyFromHash(hash: string): string | null {
  const key = new URLSearchParams(hash.replace(/^#/, "")).get("k");
  return key && KEY_RE.test(key) ? key : null;
}

export function showKeyInAddress(key: string | null): void {
  const url = `${window.location.pathname}${key ? `#k=${key}` : ""}`;
  window.history.replaceState(window.history.state, "", url);
}
