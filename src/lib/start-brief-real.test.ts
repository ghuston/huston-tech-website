// The brief's checks on the real question data (src/content/start.ts). Skipped while that file is absent.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { cleanAnswers, neededMissing, skipped } from "./start-answers.ts";
import { BRIEF_LIMIT, buildBrief, CUT_MARK } from "./start-brief.ts";
import type { StartQuestions } from "./start-types.ts";
import { worstAnswers, worstFiles, worstWho } from "./start-worst-case.ts";

const file = new URL("../content/start.ts", import.meta.url);
const skip = !existsSync(file) && "src/content/start.ts is not there yet";
const load = async (): Promise<StartQuestions> => ((await import(file.href)) as { startQuestions: StartQuestions }).startQuestions;

test("every cap at once on the real questions stays under 40,000 characters and is never cut", { skip }, async () => {
  const questions = await load();
  const brief = buildBrief(worstWho, cleanAnswers(questions, worstAnswers(questions)), questions, worstFiles, { siteUrl: "https://hustonlogic.com" });
  const group = questions.screens.flatMap((screen) => (screen.kind === "sites" ? screen.groups : [])).find((g) => g.sites.some((s) => s.id === "bakery"));
  const site = group?.sites.find((s) => s.id === "bakery");
  assert.ok(group && site);
  const line = `- ${site.name}${group.heading ? ` (${group.heading})` : ""}, https://hustonlogic.com/demos/bakery`;
  assert.ok(brief.split("\n").some((found) => found === line), line);
  assert.ok(brief.length < BRIEF_LIMIT, String(brief.length));
  assert.ok(!brief.includes(CUT_MARK));
});

test("the real questions need only 1a, and a sparse brief lists the rest as skipped", { skip }, async () => {
  const questions = await load();
  const needed = questions.screens.filter((screen) => screen.needed);
  assert.equal(needed.length, 1);
  const answers = cleanAnswers(questions, { [needed[0].id]: "I fix roofs." });
  assert.deepEqual(neededMissing(worstWho, answers, questions), []);
  const brief = buildBrief(worstWho, answers, questions, []);
  for (const screen of skipped(questions, answers)) assert.ok(brief.includes(`- ${screen.label}`), screen.id);
});

test("screen ids and site ids are unique, so no two answers share a key", { skip }, async () => {
  const questions = await load();
  const unique = (ids: string[]): void => assert.equal(new Set(ids).size, ids.length, String(ids));
  unique(questions.screens.map((screen) => screen.id));
  for (const screen of questions.screens) if (screen.kind === "sites") unique(screen.groups.flatMap((group) => group.sites.map((site) => site.id)));
});
