// The rules for the questionnaire's answers (spec section 10): shapes, caps, the four needed and what was skipped.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { cleanAnswers, cleanWho, followShown, neededMissing, skipped, whoProblems } from "./start-answers.ts";
import type { StartQuestions } from "./start-types.ts";

const base = { chapter: 1 as const, brief: "words" as const, label: "L", question: "Q" };
const questions: StartQuestions = {
  version: 1,
  chapters: [],
  screens: [
    { ...base, id: "do", kind: "text", size: "long", needed: true },
    { ...base, id: "short", kind: "text", size: "short" },
    { ...base, id: "site", kind: "choice", options: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }], follows: [
      { id: "url", kind: "link", label: "Address", when: ["yes"] },
      { id: "bugs", kind: "chips", label: "Bugs", options: [{ id: "slow", label: "Slow" }] },
    ] },
    { ...base, id: "words", kind: "chips", options: [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }], max: 2, ownWord: "Your own word" },
    { ...base, id: "pair", kind: "pair", a: { id: "a", label: "Light", art: "x" }, b: { id: "b", label: "Dark", art: "y" }, either: "Either works" },
    { ...base, id: "verdict", kind: "verdict", art: "x" },
    { ...base, id: "picks", kind: "picks", options: [{ id: "cafe", label: "Cafe", art: "x", words: ["warm"] }] },
    { ...base, id: "colors", kind: "swatches", moods: [{ id: "earth", label: "Earth", colors: [] }], follows: [{ id: "brand", kind: "short", label: "Brand colors" }] },
    { ...base, id: "sites", kind: "sites", groups: [{ sites: [{ id: "apple", name: "Apple", line: "x", href: "https://apple.com" }] }], reasons: [{ id: "colors", label: "The colors" }] },
    { ...base, id: "list", kind: "list", max: 2, rowLabel: "Link", addLabel: "Add", fields: [{ id: "url", kind: "link", label: "Address" }, { id: "why", kind: "chips", label: "Why", options: [{ id: "look", label: "Look" }] }] },
    { ...base, id: "facts", kind: "facts", fields: [{ id: "phone", kind: "short", label: "Phone" }, { id: "when", kind: "date", label: "When" }] },
  ],
};

describe("cleanAnswers", () => {
  test("drops unknown screens, options, fields and wrong shapes", () => {
    const out = cleanAnswers(questions, {
      nope: "x",
      do: 12,
      site: { pick: "maybe" },
      words: { picks: ["a", "zzz"] },
      pair: "c",
      verdict: "yes",
      picks: "bar",
      sites: { banana: { verdict: "like" }, apple: { verdict: "meh", reasons: ["nah"] } },
      list: [{ junk: "x" }],
      facts: { fields: { other: "x" } },
    });
    assert.deepEqual(out, { words: { picks: ["a"] } });
  });

  test("answers that are not an object give nothing", () => {
    for (const raw of [null, undefined, 3, "x", []]) assert.deepEqual(cleanAnswers(questions, raw), {});
  });

  test("keeps every kind of good answer", () => {
    const good = {
      do: "I fix roofs.",
      short: "Hi",
      site: { pick: "yes", more: { url: "example.com", bugs: ["slow"] } },
      words: { picks: ["a"], own: "salty" },
      pair: "either",
      verdict: "love",
      picks: "cafe",
      colors: { picks: ["earth"], more: { brand: "navy" } },
      sites: { apple: { verdict: "like", reasons: ["colors"], note: "Nice" } },
      list: [{ url: "a.com", why: ["look"] }],
      facts: { fields: { phone: "555-0100", when: "2027-03-01" } },
    };
    assert.deepEqual(cleanAnswers(questions, good), good);
  });

  test("cuts every text to its cap, and picks and rows to their max", () => {
    const x = "x".repeat(5000);
    const out = cleanAnswers(questions, {
      do: x,
      short: x,
      site: { pick: "yes", more: { url: x } },
      words: { picks: ["a", "b", "c"], own: x },
      sites: { apple: { note: x } },
      list: [{ url: x }, { url: "b" }, { url: "c" }],
      facts: { fields: { phone: x, when: x } },
    });
    const at = (...path: string[]): { length: number; own?: string } => path.reduce<unknown>((v, k) => (v as Record<string, unknown>)[k], out) as { length: number; own?: string };
    assert.equal(at("do").length, 1200);
    assert.equal(at("short").length, 300);
    assert.equal(at("site", "more", "url").length, 300);
    assert.deepEqual(at("words", "picks"), ["a", "b"]);
    assert.equal(at("words").own, undefined);
    assert.equal((cleanAnswers(questions, { words: { own: x } }).words as { own: string }).own.length, 40);
    assert.equal(at("sites", "apple", "note").length, 240);
    assert.equal(at("list").length, 2);
    assert.equal(at("facts", "fields", "phone").length, 300);
    assert.equal(at("facts", "fields", "when").length, 40);
  });

  test("their own word takes one of the places: with every place picked, the word is the one dropped", () => {
    assert.deepEqual(cleanAnswers(questions, { words: { picks: ["a", "b"], own: "salty" } }), { words: { picks: ["a", "b"] } });
    assert.deepEqual(cleanAnswers(questions, { words: { picks: ["a"], own: "salty" } }), { words: { picks: ["a"], own: "salty" } });
  });

  test("cleans control characters and odd line breaks, and limits how many line breaks a long answer keeps", () => {
    const out = cleanAnswers(questions, { do: "a\r\n\r\n\r\n\r\nb\u0000c\u202ed\u2028e\tf", short: "one\ntwo" });
    assert.equal(out.do, "a\n\nbcd\ne f");
    assert.equal(out.short, "one two");
    const many = cleanAnswers(questions, { do: "x\n".repeat(600) }).do as string;
    assert.ok((many.match(/\n/g) ?? []).length <= 30);
    assert.ok(many.includes("x x"), "the words are kept when line breaks are not");
  });

  test("an empty answer has no key at all, and a cut never leaves half a character", () => {
    assert.deepEqual(cleanAnswers(questions, { do: "   ", words: { picks: [] }, list: [{ url: " " }], facts: { fields: { phone: "" } }, sites: { apple: {} }, site: {} }), {});
    const cut = cleanAnswers(questions, { short: "a".repeat(299) + "\u{1F600}" }).short as string;
    assert.equal(cut, "a".repeat(299));
  });

  test("a prototype key is not an answer", () => {
    const raw = JSON.parse('{"__proto__": {"pair": "a"}, "constructor": "x", "sites": {"__proto__": {"verdict": "like"}}}');
    assert.deepEqual(cleanAnswers(questions, raw), {});
  });
});

describe("a follow box whose pick is gone", () => {
  test("is not an answer: the cleaner drops it, and drops the screen when nothing else is left", () => {
    assert.deepEqual(cleanAnswers(questions, { site: { pick: "no", more: { url: "old.example", bugs: ["slow"] } } }), { site: { pick: "no", more: { bugs: ["slow"] } } });
    assert.deepEqual(cleanAnswers(questions, { site: { more: { url: "old.example" } } }), {});
  });

  test("half of a two-part character never survives, in an answer or a welcome box", () => {
    assert.deepEqual(cleanAnswers(questions, { short: "a\ud83dz\udc00" }), { short: "az" });
    assert.equal(cleanWho({ business: "Acme\ud800 Co" }).business, "Acme Co");
  });
});

describe("the four needed, and who", () => {
  const who = { business: "Acme", firstName: "Ada", email: "ada@example.org" };

  test("neededMissing lists the welcome boxes and the needed screens", () => {
    assert.deepEqual(neededMissing(who, { do: "x" }, questions), []);
    assert.deepEqual(neededMissing({ business: " ", firstName: "", email: "nope" }, {}, questions), ["business", "firstName", "email", "do"]);
  });

  test("whoProblems checks presence, length and the email's shape", () => {
    assert.deepEqual(whoProblems(who), []);
    assert.deepEqual(whoProblems({ business: "b".repeat(101), firstName: "f".repeat(61), email: "a@b" }), ["business", "firstName", "email"]);
  });

  test("an address with a display name, a list or quotes in it is not an address", () => {
    for (const email of ["a<v@example.org>", "a@example.org,b@example.org", "a;v@example.org", '"v"@example.org', "v(x)@example.org"]) assert.deepEqual(whoProblems({ ...who, email }), ["email"], email);
    assert.deepEqual(whoProblems({ ...who, email: "o'hara+site@mail.example.co.uk" }), []);
  });

  test("cleanWho makes each box one plain line and never throws", () => {
    assert.deepEqual(cleanWho({ business: " Acme\n\nCo ", firstName: 4, email: "a@b.co " }), { business: "Acme Co", firstName: "", email: "a@b.co" });
    assert.deepEqual(cleanWho(null), { business: "", firstName: "", email: "" });
  });
});

describe("skipped and follows", () => {
  test("skipped lists screens with no answer, in order", () => {
    const ids = skipped(questions, { do: "x", pair: "a" }).map((s) => s.id);
    assert.deepEqual(ids, ["short", "site", "words", "verdict", "picks", "colors", "sites", "list", "facts"]);
  });

  test("a follow with `when` shows only for those picks", () => {
    const screen = questions.screens[2] as Extract<StartQuestions["screens"][number], { kind: "choice" }>;
    const [url, bugs] = screen.follows ?? [];
    assert.equal(followShown(url, { pick: "yes" }), true);
    assert.equal(followShown(url, { pick: "no" }), false);
    assert.equal(followShown(bugs, { pick: "no" }), true);
    assert.equal(followShown(url, { picks: ["yes"] }), true);
  });
});
