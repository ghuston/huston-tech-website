/** What reading the entry does to this device's draft. Pure, with relative imports, so node can test it. */
import type { StartEntryView } from "../../lib/start-types.ts";
import { resumeStep, stepIndex } from "./answers.ts";
import { emptyDraft, type Draft } from "./draft.ts";

/** The store can answer with a copy up to a minute old. Both stamps are the server's, so these two can be compared. */
const staleRead = (local: Draft, entry: StartEntryView): boolean => local.base > entry.updatedAt;

/**
 * The server's answers, unless this device holds unsaved ones. Those win while the entry is still the one they were typed
 * on. The browser's clock and the server's are compared only when both sides changed, since neither can be trusted
 * against the other.
 */
function localWins(local: Draft, entry: StartEntryView): boolean {
  if (staleRead(local, entry)) return true;
  if (!local.dirty) return false;
  if (local.base === entry.updatedAt) return true;
  if (local.base === "" && Object.keys(entry.answers).length === 0) return true;
  return local.updatedAt > entry.updatedAt;
}

/** `same` is this device's draft of this questionnaire, or null. */
export function mergeEntry(entry: StartEntryView, key: string, same: Draft | null): Draft {
  const local = same && localWins(same, entry) ? same : null;
  const answers = local ? local.answers : entry.answers;
  return {
    ...(same ?? emptyDraft),
    key,
    begun: true,
    who: local ? local.who : entry.who,
    answers,
    updatedAt: local ? local.updatedAt : entry.updatedAt,
    base: local && staleRead(local, entry) ? local.base : entry.updatedAt,
    dirty: local?.dirty ?? false,
    sent: entry.sent,
    files: entry.files,
    filesOffered: same && same.sent.length > 0 ? same.filesOffered : entry.sent.length > 0,
    at: same?.begun && stepIndex(same.at) >= 0 ? same.at : entry.sent.length > 0 ? "review" : resumeStep(answers),
  };
}

/**
 * The Worker has stored the answers this device had at `carried`, under `stamp`. Anything typed since stays unsaved, on
 * top of that copy.
 */
export const taken = (now: Draft, carried: string, stamp: string): Partial<Draft> => ({ base: stamp, ...(now.updatedAt === carried ? { dirty: false, updatedAt: stamp } : {}) });

/** A move to or from the review: from then on every screen offers the way back to it. */
export const seenAfterMove = (draft: Draft, to: string): boolean => draft.seenReview || draft.at === "review" || to === "review";

export const canReturnToReview = (draft: Draft): boolean => draft.seenReview || draft.sent.length > 0;
