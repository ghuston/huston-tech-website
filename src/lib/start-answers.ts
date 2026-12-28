/**
 * The rules for the questionnaire's answers, shared by the browser and the Worker (spec section 10). Pure, and
 * import-free but for the types: cleaning never throws, whatever it is given, and never invents an answer.
 */
import { START_CAPS, type StartAnswer, type StartAnswers, type StartFollow, type StartOption, type StartQuestions, type StartScreen, type StartWho } from "./start-types.ts";

/** Line breaks one answer may keep. More become spaces, so the brief's size stays bounded. */
const MAX_BREAKS = 30;
const NOTE_BREAKS = 5;

// One plain address: no display name, list or quoting, which would slip past the per-address cap on link emails.
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;
// C0 (but tab and newline, handled apart), DEL, C1, the marks that reorder text on screen, and half of a two-part
// character, which a browser can send and which cannot be written into a file's details.
const UNSEEN = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069\p{Cs}]/gu;

/** The first `cap` characters, never ending in half of a two-part character. */
function cut(value: string, cap: number): string {
  if (value.length <= cap) return value;
  const out = value.slice(0, cap);
  return /[\ud800-\udbff]$/.test(out) ? out.slice(0, -1) : out;
}

const plain = (value: string): string => value.replace(/\r\n?|[\u2028\u2029]/g, "\n").replace(/\t/g, " ").replace(UNSEEN, "");

function line(value: unknown, cap: number): string {
  if (typeof value !== "string") return "";
  return cut(plain(value).replace(/\s+/g, " ").trim(), cap).trim();
}

function text(value: unknown, cap: number, breaks: number): string {
  if (typeof value !== "string") return "";
  let seen = 0;
  const kept = plain(value)
    .trim()
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\n/g, () => (++seen > breaks ? " " : "\n"));
  return cut(kept, cap).trim();
}

const record = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

const own = (source: Record<string, unknown>, key: string): unknown => (Object.hasOwn(source, key) ? source[key] : undefined);

function oneId(options: readonly StartOption[] | undefined, value: unknown): string {
  return options?.some((option) => option.id === value) ? (value as string) : "";
}

function ids(options: readonly StartOption[] | undefined, value: unknown, max?: number): string[] {
  if (!Array.isArray(value)) return [];
  const known = [...new Set(value)].filter((id): id is string => oneId(options, id) !== "");
  return known.slice(0, max ?? known.length);
}

function followValue(follow: StartFollow, value: unknown): string | string[] {
  if (follow.kind === "chips") return ids(follow.options, value);
  if (follow.kind === "long") return text(value, START_CAPS.long, MAX_BREAKS);
  if (follow.kind === "date") return line(value, START_CAPS.own);
  return line(value, follow.kind === "link" ? START_CAPS.link : START_CAPS.short);
}

/** The follow boxes that hold something, in the question data's order. */
function follows(fields: readonly StartFollow[] | undefined, value: unknown): Record<string, string | string[]> {
  const given = record(value);
  const out: Record<string, string | string[]> = {};
  for (const follow of fields ?? []) {
    const cleaned = followValue(follow, own(given, follow.id));
    if (cleaned.length > 0) out[follow.id] = cleaned;
  }
  return out;
}

const filled = (value: object): boolean => Object.keys(value).length > 0;

function cleanOne(screen: StartScreen, raw: unknown): StartAnswer | undefined {
  switch (screen.kind) {
    case "text":
      return (screen.size === "long" ? text(raw, START_CAPS.long, MAX_BREAKS) : line(raw, START_CAPS.short)) || undefined;
    case "picks":
      return oneId(screen.options, raw) || undefined;
    case "pair":
      return raw === "a" || raw === "b" || raw === "either" ? raw : undefined;
    case "verdict":
      return raw === "love" || raw === "meh" || raw === "no" ? raw : undefined;
    case "choice":
    case "chips":
    case "swatches": {
      const given = record(raw);
      const out: { pick?: string; picks?: string[]; own?: string; more?: Record<string, string | string[]> } = {};
      if (screen.kind === "choice") {
        const pick = oneId(screen.options, given.pick);
        if (pick) out.pick = pick;
      } else {
        const picks = screen.kind === "chips" ? ids(screen.options, given.picks, screen.max) : ids(screen.moods, given.picks);
        if (picks.length > 0) out.picks = picks;
        if (screen.kind === "chips" && screen.ownWord !== undefined) {
          const word = line(given.own, START_CAPS.own);
          // Their own word takes one of the places in "pick up to N": with every place picked, the word is dropped.
          if (word && picks.length < (screen.max ?? Infinity)) out.own = word;
        }
      }
      const more = follows(screen.follows?.filter((follow) => followShown(follow, out)), given.more);
      if (filled(more)) out.more = more;
      return filled(out) ? out : undefined;
    }
    case "sites": {
      const given = record(raw);
      const out: Record<string, { verdict?: "like" | "no"; reasons?: string[]; note?: string }> = {};
      for (const site of screen.groups.flatMap((group) => group.sites)) {
        const answer = record(own(given, site.id));
        const kept: (typeof out)[string] = {};
        if (answer.verdict === "like" || answer.verdict === "no") kept.verdict = answer.verdict;
        const reasons = ids(screen.reasons, answer.reasons);
        if (reasons.length > 0) kept.reasons = reasons;
        const note = text(answer.note, START_CAPS.note, NOTE_BREAKS);
        if (note) kept.note = note;
        if (filled(kept)) out[site.id] = kept;
      }
      return filled(out) ? out : undefined;
    }
    case "list": {
      if (!Array.isArray(raw)) return undefined;
      const rows = raw
        .map((row) => follows(screen.fields, row))
        .filter(filled)
        .slice(0, screen.max);
      return rows.length > 0 ? rows : undefined;
    }
    case "facts": {
      const fields: Record<string, string> = {};
      for (const [id, value] of Object.entries(follows(screen.fields, record(raw).fields))) fields[id] = Array.isArray(value) ? value.join(", ") : value;
      return filled(fields) ? { fields } : undefined;
    }
  }
}

/** A valid answer set: unknown screens and options dropped, every text cut to its cap, empty answers left out. */
export function cleanAnswers(questions: StartQuestions, raw: unknown): StartAnswers {
  const given = record(raw);
  const out: StartAnswers = {};
  for (const screen of questions.screens) {
    const answer = cleanOne(screen, own(given, screen.id));
    if (answer !== undefined) out[screen.id] = answer;
  }
  return out;
}

/** The welcome's three boxes, each one plain line. A box that is too long stays too long, for `whoProblems` to say so. */
export function cleanWho(raw: unknown): StartWho {
  const given = record(raw);
  const box = (value: unknown): string => line(value, 1000);
  return { business: box(given.business), firstName: box(given.firstName), email: box(given.email) };
}

/** Which of the three boxes cannot be used. */
export function whoProblems(who: StartWho): (keyof StartWho)[] {
  const problems: (keyof StartWho)[] = [];
  if (who.business.trim() === "" || who.business.length > START_CAPS.business) problems.push("business");
  if (who.firstName.trim() === "" || who.firstName.length > START_CAPS.firstName) problems.push("firstName");
  if (who.email.length > START_CAPS.email || !EMAIL.test(who.email.trim())) problems.push("email");
  return problems;
}

/** Which of the needed answers are missing: the box names, then the ids of needed screens. */
export function neededMissing(who: StartWho, answers: StartAnswers, questions: StartQuestions): string[] {
  return [...whoProblems(who), ...questions.screens.filter((screen) => screen.needed && answers[screen.id] === undefined).map((screen) => screen.id)];
}

/** Every screen with no answer, in order. Expects a cleaned answer set. */
export function skipped(questions: StartQuestions, answers: StartAnswers): StartScreen[] {
  return questions.screens.filter((screen) => answers[screen.id] === undefined);
}

/** Whether a follow box shows for what was picked. */
export function followShown(follow: StartFollow, answer: unknown): boolean {
  if (!follow.when) return true;
  const given = record(answer);
  const picked = [given.pick, ...(Array.isArray(given.picks) ? given.picks : [])];
  return follow.when.some((id) => picked.includes(id));
}
