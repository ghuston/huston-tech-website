/** Reading an answer set: what counts as answered, and the short form the review screen shows. */
// Relative imports with extensions, so node can run these with the Worker's cleaner (src/lib/start-roundtrip.test.ts).
import { startQuestions, startUi } from "../../content/start.ts";
import { cleanAnswers, cleanWho, neededMissing, whoProblems } from "../../lib/start-answers.ts";
import type { StartAnswer, StartAnswers, StartFollow, StartScreen, StartWho } from "../../lib/start-types.ts";

export type ChoiceAnswer = { pick?: string; picks?: string[]; own?: string; more?: Record<string, string | string[]> };
export type SiteAnswer = { verdict?: "like" | "no"; reasons?: string[]; note?: string };
export type Row = Record<string, string | string[]>;

export const asText = (a: StartAnswer | undefined): string => (typeof a === "string" ? a : "");
export const asChoice = (a: StartAnswer | undefined): ChoiceAnswer =>
  typeof a === "object" && a !== null && !Array.isArray(a) ? (a as ChoiceAnswer) : {};
export const asSites = (a: StartAnswer | undefined): Record<string, SiteAnswer> =>
  typeof a === "object" && a !== null && !Array.isArray(a) ? (a as Record<string, SiteAnswer>) : {};
export const asRows = (a: StartAnswer | undefined): Row[] => (Array.isArray(a) ? a : []);
export const asFields = (a: StartAnswer | undefined): Record<string, string> =>
  typeof a === "object" && a !== null && !Array.isArray(a) && "fields" in a ? (a as { fields: Record<string, string> }).fields : {};

const filled = (v: string | string[] | undefined): boolean => (Array.isArray(v) ? v.length > 0 : Boolean(v?.trim()));

/** The picked option ids of a choice, chips or swatches answer. */
export function picked(a: StartAnswer | undefined): string[] {
  const c = asChoice(a);
  return c.picks ?? (c.pick ? [c.pick] : []);
}

export const followShown = (follow: StartFollow, picks: readonly string[]): boolean => !follow.when || follow.when.some((id) => picks.includes(id));

export const rowFilled = (row: Row): boolean => Object.values(row).some(filled);

export function isAnswered(screen: StartScreen, answers: StartAnswers): boolean {
  const a = answers[screen.id];
  switch (screen.kind) {
    case "text":
    case "pair":
    case "verdict":
    case "picks":
      return Boolean(asText(a).trim());
    case "choice":
    case "chips":
    case "swatches": {
      const c = asChoice(a);
      // What was typed in a box its pick no longer shows is not an answer.
      const picks = picked(a);
      return picks.length > 0 || filled(c.own) || (screen.follows ?? []).some((f) => followShown(f, picks) && filled(c.more?.[f.id]));
    }
    case "sites":
      return Object.values(asSites(a)).some((s) => s.verdict || filled(s.reasons) || filled(s.note));
    case "list":
      return asRows(a).some(rowFilled);
    case "facts":
      return Object.values(asFields(a)).some(filled);
  }
}

/** The files from earlier visits: those not already listed as added just now. By id, since names repeat and get tidied. */
export const earlierFiles = <F extends { id: string }>(files: readonly F[], items: readonly { fileId?: string }[]): F[] =>
  files.filter((file) => !items.some((item) => item.fileId === file.id));

/** The welcome boxes that cannot be used, judged as the Worker judges them. */
export const unusableBoxes = (who: StartWho): (keyof StartWho)[] => whoProblems(cleanWho(who));

/** What still stops a send, as the Worker will judge it: box names, then screen ids. */
export const missingNeeded = (who: StartWho, answers: StartAnswers): string[] =>
  neededMissing(cleanWho(who), cleanAnswers(startQuestions, answers), startQuestions);

/** The lines that may offer email: with no public email there is nothing to offer, so they leave it out. */
export function emailLines(email: string): Record<keyof typeof startUi.withoutEmail, string> {
  if (!email) return startUi.withoutEmail;
  const { unavailable, tooBig, failed, noteMissing } = startUi.files;
  return { noScript: startUi.noScript, unavailable, tooBig, failed, noteMissing };
}

/** A refusal's line without the address it ends on, since the screen adds the address as a link. */
export const beforeAddress = (note: string, address: string): string => (address ? note.replace(address, "").trim() : note);

const labelOf = (options: readonly { id: string; label: string }[], id: string): string => options.find((o) => o.id === id)?.label ?? id;

/** One follow value as words. */
function followWords(follow: StartFollow, value: string | string[] | undefined): string {
  if (!filled(value)) return "";
  if (Array.isArray(value)) return value.map((id) => labelOf(follow.options ?? [], id)).join(", ");
  return value ?? "";
}

/** The answer in a few words, or "" when there is none. */
export function summary(screen: StartScreen, answers: StartAnswers): string {
  if (!isAnswered(screen, answers)) return "";
  const a = answers[screen.id];
  switch (screen.kind) {
    case "text":
      return asText(a);
    case "pair":
      return asText(a) === "either" ? screen.either : asText(a) === "a" ? screen.a.label : screen.b.label;
    case "verdict":
      return startUi.verdicts[asText(a) as keyof typeof startUi.verdicts] ?? "";
    case "picks":
      return labelOf(screen.options, asText(a));
    case "choice":
    case "chips":
    case "swatches": {
      const c = asChoice(a);
      const options = screen.kind === "swatches" ? screen.moods : screen.options;
      const picks = picked(a);
      const words = [...picks.map((id) => labelOf(options, id)), c.own?.trim() ?? ""].filter(Boolean).join(", ");
      const more = (screen.follows ?? [])
        .filter((f) => followShown(f, picks))
        .map((f) => followWords(f, c.more?.[f.id]))
        .filter(Boolean);
      return [words, ...more].filter(Boolean).join(" / ");
    }
    case "sites":
      return Object.entries(asSites(a))
        .flatMap(([id, s]) => {
          const name = screen.groups.flatMap((g) => g.sites).find((site) => site.id === id)?.name ?? id;
          const words = [
            s.verdict === "like" ? startUi.like : s.verdict === "no" ? startUi.notForMe : "",
            (s.reasons ?? []).map((r) => labelOf(screen.reasons, r)).join(", "),
            s.note?.trim() ?? "",
          ].filter(Boolean);
          return words.length ? [`${name}: ${words.join(" / ")}`] : [];
        })
        .join("; ");
    case "list":
      return asRows(a)
        .filter(rowFilled)
        .map((row) =>
          screen.fields
            .map((f) => followWords(f, row[f.id]))
            .filter(Boolean)
            .join(" / "),
        )
        .join("; ");
    case "facts":
      return screen.fields
        .map((f) => (filled(asFields(a)[f.id]) ? `${f.label}: ${asFields(a)[f.id]}` : ""))
        .filter(Boolean)
        .join("; ");
  }
}

export const screensOf = (chapter: number): StartScreen[] => startQuestions.screens.filter((s) => s.chapter === chapter);

const QUICK = new Set<StartScreen["kind"]>(["pair", "verdict", "picks"]);

/**
 * The count the client sees. A run of quick taps of one kind is one question, as the brief letters them, and has a
 * second count of its own.
 */
export function countOf(screen: StartScreen): { question: number; questions: number; run?: { kind: "pair" | "verdict" | "picks"; n: number; total: number } } {
  const groups: StartScreen[][] = [];
  for (const s of screensOf(screen.chapter)) {
    const last = groups[groups.length - 1];
    if (last && QUICK.has(s.kind) && last[0]?.kind === s.kind) last.push(s);
    else groups.push([s]);
  }
  const at = groups.findIndex((g) => g.some((s) => s.id === screen.id));
  const group = groups[at] ?? [];
  const kind = screen.kind;
  const run = kind === "pair" || kind === "verdict" || kind === "picks" ? { kind, n: group.findIndex((s) => s.id === screen.id) + 1, total: group.length } : undefined;
  return { question: at + 1, questions: groups.length, ...(run ? { run } : {}) };
}

/** The flow, in order: welcome, each chapter's screens and its closing moment, the review, the thanks. */
export type Step =
  | { id: "welcome" | "review" | "thanks" }
  | { id: string; screen: StartScreen; chapter: number }
  | { id: string; end: true; chapter: number };

export const steps: Step[] = [
  { id: "welcome" },
  ...startQuestions.chapters.flatMap((c): Step[] => [
    ...screensOf(c.number).map((screen) => ({ id: screen.id, screen, chapter: c.number })),
    { id: `end-${c.number}`, end: true, chapter: c.number },
  ]),
  { id: "review" },
  { id: "thanks" },
];

export const stepIndex = (id: string): number => steps.findIndex((s) => s.id === id);

/** Where to carry on when only the answers are known (another device): the screen after the last answered one. */
export function resumeStep(answers: StartAnswers): string {
  const screens = startQuestions.screens;
  let last = -1;
  screens.forEach((s, i) => {
    if (isAnswered(s, answers)) last = i;
  });
  return screens[last + 1]?.id ?? "review";
}
