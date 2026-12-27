/** Test helper only: an answer set with every cap reached at once, for any question data (the brief's size bound, spec section 10). */
import { START_CAPS, START_FILE_LIMITS, type StartAnswers, type StartFile, type StartFollow, type StartQuestions, type StartWho } from "./start-types.ts";

/** `cap` characters with line breaks in them, which cost the most in the brief. */
const filler = (cap: number): string => "Wide words\n".repeat(Math.ceil(cap / 11)).slice(0, cap - 1) + "W";

function follow(f: StartFollow): string | string[] {
  if (f.kind === "chips") return (f.options ?? []).map((o) => o.id);
  if (f.kind === "long") return filler(START_CAPS.long);
  if (f.kind === "date") return filler(START_CAPS.own);
  return filler(f.kind === "link" ? START_CAPS.link : START_CAPS.short);
}

const followAll = (fields: readonly StartFollow[] | undefined): Record<string, string | string[]> =>
  Object.fromEntries((fields ?? []).map((f) => [f.id, follow(f)]));

/** The longest option of a list, so a single pick is the worst one too. */
const longest = <T extends { id: string; label: string }>(options: readonly T[]): string => [...options].sort((a, b) => b.label.length - a.label.length)[0].id;

export function worstAnswers(questions: StartQuestions): StartAnswers {
  const out: StartAnswers = {};
  for (const screen of questions.screens) {
    if (screen.kind === "text") out[screen.id] = filler(screen.size === "long" ? START_CAPS.long : START_CAPS.short);
    else if (screen.kind === "picks") out[screen.id] = longest(screen.options);
    else if (screen.kind === "pair") out[screen.id] = "either";
    else if (screen.kind === "verdict") out[screen.id] = "meh";
    else if (screen.kind === "choice") out[screen.id] = { pick: longest(screen.options), more: followAll(screen.follows) };
    else if (screen.kind === "chips")
      out[screen.id] = { picks: screen.options.slice(0, screen.max ? screen.max - 1 : screen.options.length).map((o) => o.id), own: filler(START_CAPS.own).replace(/\n/g, " "), more: followAll(screen.follows) };
    else if (screen.kind === "swatches") out[screen.id] = { picks: screen.moods.map((o) => o.id), more: followAll(screen.follows) };
    else if (screen.kind === "sites")
      out[screen.id] = Object.fromEntries(
        screen.groups.flatMap((g) => g.sites).map((site) => [site.id, { verdict: "no" as const, reasons: screen.reasons.map((r) => r.id), note: filler(START_CAPS.note) }]),
      );
    else if (screen.kind === "list") out[screen.id] = Array.from({ length: screen.max }, () => followAll(screen.fields));
    else out[screen.id] = { fields: followAll(screen.fields) as Record<string, string> };
  }
  return out;
}

export const worstWho: StartWho = { business: "B".repeat(START_CAPS.business), firstName: "F".repeat(START_CAPS.firstName), email: `${"e".repeat(START_CAPS.email - 8)}@ex.test` };

export const worstFiles: StartFile[] = Array.from({ length: START_FILE_LIMITS.filesPerClient }, (_, i) => ({
  id: `file${i}`,
  name: "n".repeat(80),
  kind: "heic" as const,
  bytes: START_FILE_LIMITS.fileBytes,
  at: "2027-01-01T00:00:00.000Z",
}));
