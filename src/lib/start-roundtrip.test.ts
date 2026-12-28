// The two halves of the questionnaire, joined: answers built the way the screens build them (src/components/start) must
// come through the Worker's cleaner unchanged, and the screens must judge "needed" by the Worker's own rules.
import assert from "node:assert/strict";
import { test } from "node:test";
import { asRows, beforeAddress, emailLines, followShown, isAnswered, missingNeeded, summary, unusableBoxes } from "../components/start/answers.ts";
import { startQuestions, startUi } from "../content/start.ts";
import { cleanAnswers, cleanWho, neededMissing, whoProblems } from "./start-answers.ts";
import { buildBrief } from "./start-brief.ts";
import type { StartAnswer, StartAnswers, StartFollow, StartScreen, StartWho } from "./start-types.ts";

const WHO: StartWho = { business: "Corner Loaf", firstName: "Dana", email: "dana@example.org" };
const screen = (id: string): StartScreen => startQuestions.screens.find((s) => s.id === id) as StartScreen;
const clean = (id: string, value: unknown): StartAnswer | undefined => cleanAnswers(startQuestions, { [id]: value })[id];

/** One follow box or row field, as Follows.tsx hands it over: every chips value is a list, one pick or many. */
function followValue(follow: StartFollow): string | string[] {
  const options = (follow.options ?? []).map((o) => o.id);
  if (follow.kind === "chips") return follow.id === "where" || follow.id === "mark" ? options.slice(-1) : options.slice(0, 2);
  if (follow.kind === "date") return "2027-03-05";
  if (follow.kind === "link") return `example.org/${follow.id}`;
  return follow.kind === "long" ? "A first line.\nA second line." : `My ${follow.id}`;
}

const values = (fields: readonly StartFollow[]) => Object.fromEntries(fields.map((f) => [f.id, followValue(f)]));

/** The follow boxes that show for these picks, all filled in. */
const more = (follows: readonly StartFollow[] | undefined, picks: string[]) => {
  const shown = (follows ?? []).filter((f) => followShown(f, picks));
  return shown.length ? { more: values(shown) } : {};
};

/** A full, honest answer to one screen, as Screen.tsx and Sites.tsx build it. */
function honest(s: StartScreen, i: number): StartAnswer {
  switch (s.kind) {
    case "text":
      return s.size === "long" ? "Bread and rolls.\n\nBaked at dawn." : "Bread.";
    case "choice": {
      const pick = s.id === "website" ? "yes" : s.id === "deadline" ? "date" : (s.options[0]?.id ?? "");
      return { pick, ...more(s.follows, [pick]) };
    }
    case "chips": {
      // A chips screen's own word takes one of its places (Screen.tsx counts it).
      const picks = s.options.map((o) => o.id).slice(0, s.max ? s.max - 1 : undefined);
      return { picks, ...(s.ownWord ? { own: "Homely" } : {}), ...more(s.follows, picks) };
    }
    case "swatches": {
      const picks = [s.moods[0]?.id ?? "", "have", "surprise"];
      return { picks, ...more(s.follows, picks) };
    }
    case "pair":
      return ["a", "b", "either"][i % 3] ?? "a";
    case "verdict":
      return ["love", "meh", "no"][i % 3] ?? "love";
    case "picks":
      return s.options[s.options.length - 1]?.id ?? "";
    case "sites":
      return Object.fromEntries(
        s.groups.flatMap((g) => g.sites).map((site, at) => [site.id, at === 0 ? { note: "Lovely." } : { verdict: at % 2 ? "like" : "no", reasons: s.reasons.map((r) => r.id), note: "The type." }]),
      ) as StartAnswer;
    case "list":
      return Array.from({ length: s.max }, () => values(s.fields));
    case "facts":
      return { fields: values(s.fields) as Record<string, string> };
  }
}

const full = (): StartAnswers => Object.fromEntries(startQuestions.screens.map((s, i) => [s.id, honest(s, i)]));

test("every screen's full answer survives the Worker's cleaner unchanged", () => {
  const raw = full();
  const kept = cleanAnswers(startQuestions, raw);
  for (const s of startQuestions.screens) {
    assert.deepStrictEqual(kept[s.id], raw[s.id], s.id);
    assert.ok(isAnswered(s, kept), s.id);
    assert.ok(summary(s, kept), s.id);
  }
  assert.equal(Object.keys(kept).length, startQuestions.screens.length);
});

test("the follows the spec names are there and kept", () => {
  const kept = cleanAnswers(startQuestions, full()) as Record<string, { more?: Record<string, unknown>; picks?: string[] }>;
  assert.deepStrictEqual(Object.keys(kept.colors?.more ?? {}), ["brand", "avoid"]);
  assert.deepStrictEqual(kept.colors?.picks?.slice(1), ["have", "surprise"]);
  assert.deepStrictEqual(Object.keys(kept.deadline?.more ?? {}), ["date", "happening"]);
});

test("each pair and verdict value is kept", () => {
  for (const value of ["a", "b", "either"]) assert.equal(clean("pair-light", value), value);
  for (const value of ["love", "meh", "no"]) assert.equal(clean("thing-popup", value), value);
});

test("empty list rows are dropped, and the screens read that as an empty list", () => {
  assert.deepStrictEqual(clean("searches", [{}, { phrase: "bread near me" }, {}]), [{ phrase: "bread near me" }]);
  assert.equal(clean("searches", [{}, {}]), undefined);
  assert.deepStrictEqual(asRows(undefined), []);
  assert.equal(isAnswered(screen("searches"), { searches: [{}, {}] }), false);
});

test("an own word at the limit survives: the screen gives it one of the places", () => {
  const feel = screen("feel");
  assert.ok(feel.kind === "chips" && feel.max === 5);
  const four = { picks: feel.options.slice(0, 4).map((o) => o.id), own: "Homely" };
  assert.deepStrictEqual(clean("feel", four), four);
  // A hand-made request cannot keep more than the screen allows: the word is the one dropped.
  const five = feel.options.slice(0, 5).map((o) => o.id);
  assert.deepStrictEqual(clean("feel", { picks: five, own: "Homely" }), { picks: five });
});

test("the screens refuse the same welcome boxes the Worker does", () => {
  for (const email of ["a[b]@example.org", "a]b@example.org", "Dana <dana@example.org>", "nope", "dana@example.org"]) {
    const who = { ...WHO, email };
    assert.deepStrictEqual(unusableBoxes(who), whoProblems(cleanWho(who)), email);
  }
  assert.deepStrictEqual(unusableBoxes({ business: "  ", firstName: "", email: "dana@example.org" }), ["business", "firstName"]);
});

test("what the screens say is missing is what the Worker says is missing", () => {
  for (const answers of [{}, { what: "  \n " }, { what: "Bread." }, { website: { pick: "no" } }] as StartAnswers[]) {
    assert.deepStrictEqual(missingNeeded(WHO, answers), neededMissing(WHO, cleanAnswers(startQuestions, answers), startQuestions));
  }
  assert.deepStrictEqual(missingNeeded({ ...WHO, email: "x" }, {}), ["email", "what"]);
});

test("a refusal that names the address is shown with the address once, as the link", () => {
  const address = "grant@hustonlogic.com";
  assert.equal(beforeAddress(`I can't take that kind of file here. Email it to me instead. ${address}`, address), "I can't take that kind of file here. Email it to me instead.");
  assert.equal(beforeAddress("That file didn't arrive. Try it again.", address), "That file didn't arrive. Try it again.");
  assert.equal(beforeAddress("That file didn't arrive.", ""), "That file didn't arrive.");
});

test("with a public email every line that offers it is as written; with none, each ends before the offer", () => {
  const { unavailable, tooBig, failed, noteMissing } = startUi.files;
  assert.deepEqual(emailLines("hello@example.test"), { noScript: startUi.noScript, unavailable, tooBig, failed, noteMissing });
  const without = emailLines("");
  assert.deepEqual(Object.keys(without).sort(), ["failed", "noScript", "noteMissing", "tooBig", "unavailable"]);
  for (const line of Object.values(without)) assert.doesNotMatch(line, /e-?mail|@/i);
});

test("in the brief, a label that is a question takes no colon after its question mark", () => {
  const brief = buildBrief(WHO, cleanAnswers(startQuestions, full()), startQuestions, []);
  assert.ok(!brief.includes("?:"), brief.split("\n").find((l) => l.includes("?:")));
  assert.match(brief, /^Good or bad\? Bad$/m);
  assert.match(brief, /^What's happening then\?\n"/m);
});

test("a follow box left behind by an unticked pick counts for nothing on screen", () => {
  const colors = startQuestions.screens.find((s) => s.id === "colors") as StartScreen;
  assert.equal(isAnswered(colors, { colors: { picks: [], more: { brand: "navy" } } }), false);
});
