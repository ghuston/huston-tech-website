// Tests for scripts/check-placeholders.mjs (the launch gate). Run with `npm run test:scripts`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { findPlaceholders, placeholdersInJson, placeholdersInCode } from "./check-placeholders.mjs";

const off = { booking: null, payments: null };
const on = {
  booking: { calendarId: "c", busyCalendarIds: [], previewCalendarId: null },
  payments: { provider: "stripe", currency: "usd" },
};

const bookingJson = JSON.stringify(
  {
    policy: "[[Booking policy]]",
    hours: { mon: [["09:00", "17:00"]] },
  },
  null,
  2,
);

function repo(files) {
  const root = mkdtempSync(join(tmpdir(), "placeholders-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

function withRepo(files, fn) {
  const root = repo(files);
  try {
    return fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("a JSON array of opening hours is not a placeholder; a [[...]] inside a string is", () => {
  assert.deepEqual(placeholdersInJson(bookingJson), [{ path: "policy", text: "[[Booking policy]]" }]);
  assert.deepEqual(placeholdersInJson('{ "hours": [["09:00", "17:00"]], "nested": [[1, 2]] }'), []);
  assert.deepEqual(placeholdersInJson('{ "[[Label]]": "x" }'), [{ path: "[[Label]]", text: "[[Label]]" }]);
  assert.deepEqual(placeholdersInJson('{ "list": ["one", "a [[Name]] and [[Date]]"] }'), [
    { path: "list[1]", text: "[[Name]]" },
    { path: "list[1]", text: "[[Date]]" },
  ]);
});

test("in TypeScript only strings and JSX text count, not array literals or comments", () => {
  const source = [
    'const hours = [["09:00", "17:00"]];',
    "// a comment that mentions [[not copy]]",
    'export const title = "Hello [[Client name]]";',
    "export const body = `Call [[phone]] today`;",
    "export const El = () => <p>[[JSX words]]</p>;",
  ].join("\n");
  assert.deepEqual(placeholdersInCode(source, "x.tsx"), [
    { line: 3, text: "[[Client name]]" },
    { line: 4, text: "[[phone]]" },
    { line: 5, text: "[[JSX words]]" },
  ]);
});

test("content of a feature that is off is skipped, with the reason, and does not fail", () => {
  withRepo({ "src/content/booking.json": bookingJson, "src/content/gift-cards.json": '{ "terms": "[[Terms]]" }' }, (root) => {
    const result = findPlaceholders({ root, config: off });
    assert.deepEqual(result.problems, []);
    assert.equal(result.skipped.length, 2);
    assert.match(result.skipped[0], /src\/content\/booking\.json: 1 placeholder not counted: booking is off \(site\.config\.ts booking is null\)/);
    assert.match(result.skipped[1], /src\/content\/gift-cards\.json: 1 placeholder not counted: gift cards are off/);
  });
});

test("a real placeholder in content of a feature that is on still fails", () => {
  withRepo({ "src/content/booking.json": bookingJson, "src/content/gift-cards.json": '{ "terms": "[[Terms]]" }' }, (root) => {
    const result = findPlaceholders({ root, config: on });
    assert.deepEqual(result.skipped, []);
    assert.deepEqual(result.problems, ["src/content/booking.json  policy  [[Booking policy]]", "src/content/gift-cards.json  terms  [[Terms]]"]);
  });
});

test("a placeholder in ordinary content always fails, and the opening hours never do", () => {
  withRepo(
    {
      "src/content/pages/home.json": '{ "blocks": [{ "content": { "title": "[[Headline]]" } }] }',
      "src/content/home.ts": 'export const home = { hours: [["09:00", "17:00"]], lede: "Hi [[Name]]" };',
      "src/app/page.md": "Line one\nA [[Markdown gap]] here\n",
      "src/content/booking.json": bookingJson,
    },
    (root) => {
      const result = findPlaceholders({ root, config: on });
      assert.deepEqual(result.problems, [
        "src/app/page.md:2  [[Markdown gap]]",
        "src/content/booking.json  policy  [[Booking policy]]",
        "src/content/home.ts:1  [[Name]]",
        "src/content/pages/home.json  blocks[0].content.title  [[Headline]]",
      ]);
    },
  );
});

test("a JSON file that does not parse is reported, not skipped silently", () => {
  withRepo({ "src/content/broken.json": '{ "a": "[[x]]", ' }, (root) => {
    const result = findPlaceholders({ root, config: off });
    assert.equal(result.problems.length, 1);
    assert.match(result.problems[0], /src\/content\/broken\.json  is not valid JSON/);
  });
});
