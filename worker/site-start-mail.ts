/** The questionnaire's three emails and its Sheet row: eleven columns, A to K (spec sections 5, 6 and 9). */
import { followShown } from "../src/lib/start-answers.ts";
import type { StartAnswers, StartFile, StartQuestions, StartWho } from "../src/lib/start-types.ts";
import { siteConfig } from "../site.config.ts";
import { providers } from "../src/content/providers.ts";
import { workerConfig } from "./config.ts";
import type { Mode } from "./env.ts";

export const SITE_EMAIL = providers.email ?? "grant@hustonlogic.com";
export const FROM = `Huston Logic <${SITE_EMAIL}>`;
export const OWNER_PAGE = `${workerConfig.editor.siteUrl || siteConfig.domain.url}/owner/start`;
/** A Sheet cell holds 50,000 characters; the formula guard can add one. */
const CELL_LIMIT = 49_000;
const CUT = " [cut: too long for one cell]";

export const sheetTab = (mode: Mode): string => (mode === "preview" ? "Questionnaires preview" : "Questionnaires");

/** The link email: fixed words, approved by Grant, with nothing the client typed. The link comes from the site's settings. */
export function linkEmail(key: string): { subject: string; text: string } {
  return {
    subject: "Your link to pick this up later",
    text: `Hi,

Here is your link to the Huston Logic questionnaire. It opens your answers on any phone or computer:

${workerConfig.editor.siteUrl}/start#k=${key}

Most questions are optional, so skip whatever you like. It saves as you go.

Keep this email to yourself: anyone with the link can read and change your answers.

Grant Huston
Huston Logic
`,
  };
}

const subject = (mode: Mode, words: string, business: string): string => `${mode === "preview" ? "[Preview] " : ""}${words}: ${business}`.slice(0, 120);

function phoneOf(questions: StartQuestions, answers: StartAnswers): string {
  for (const screen of questions.screens) {
    if (screen.kind !== "facts") continue;
    const field = screen.fields.find((f) => f.id === "phone" || /phone/i.test(f.label));
    const value = field && (answers[screen.id] as { fields: Record<string, string> } | undefined)?.fields[field.id];
    if (value) return value;
  }
  return "";
}

/** The address they gave for the website they have now: the first link box of a one-pick question. */
function currentSite(questions: StartQuestions, answers: StartAnswers): string {
  for (const screen of questions.screens) {
    if (screen.kind !== "choice") continue;
    const link = screen.follows?.find((follow) => follow.kind === "link");
    if (!link) continue;
    const answer = answers[screen.id] as { more?: Record<string, string> } | undefined;
    return followShown(link, answer) ? (answer?.more?.[link.id] ?? "") : "";
  }
  return "";
}

export interface RowInput {
  at: string;
  event: "Submitted" | "Updated" | "Files added";
  who: StartWho;
  questions: StartQuestions;
  answers: StartAnswers;
  /** The brief, or the file names on a "Files added" row. */
  brief: string;
  version: number;
  mode: Mode;
}

export function sheetRow({ at, event, who, questions, answers, brief, version, mode }: RowInput): string[] {
  const all = event === "Files added" ? "" : JSON.stringify(answers);
  const cell = all.length > CELL_LIMIT ? `${all.slice(0, CELL_LIMIT - CUT.length)}${CUT}` : all;
  return [at, event, who.business, who.firstName, who.email, phoneOf(questions, answers), currentSite(questions, answers), brief, cell, String(version), mode];
}

const savedLine = (mode: Mode, saved: boolean): string =>
  saved ? `Saved to: the "${sheetTab(mode)}" tab of the Sheet.` : "NOT saved to the Sheet: keep this email.";

export function sendNote(who: StartWho, brief: string, event: "Submitted" | "Updated", mode: Mode, saved: boolean): { subject: string; text: string } {
  return {
    subject: subject(mode, "Questionnaire", who.business),
    text: `${who.firstName} of ${who.business} ${event === "Updated" ? "sent an update to their" : "sent their"} questionnaire.
Reply to: ${who.email}
${savedLine(mode, saved)}

${brief}
`,
  };
}

export function filesNote(who: StartWho, files: readonly StartFile[], mode: Mode, saved: boolean): { subject: string; text: string } {
  const list = files.map((file) => `- ${file.name} (${file.kind.toUpperCase()}, ${Math.max(1, Math.round(file.bytes / 1024))} KB)`).join("\n");
  return {
    subject: subject(mode, "Questionnaire files", who.business),
    text: `${who.firstName} of ${who.business} added ${files.length === 1 ? "a file" : `${files.length} files`}:

${list}

Download them here (owner sign-in): ${OWNER_PAGE}
Reply to: ${who.email}
${savedLine(mode, saved)}
`,
  };
}
