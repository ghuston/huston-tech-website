// Tests for scripts/check-placeholders.mjs (the launch gate). Run with `npm run test:scripts`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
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

test("in TypeScript strings, JSX text and comments count, array literals do not", () => {
  const source = [
    'const hours = [["09:00", "17:00"]];',
    "// a comment that mentions [[not copy]]",
    'export const title = "Hello [[Client name]]";',
    "export const body = `Call [[phone]] today`;",
    "export const El = () => <p>[[JSX words]]</p>;",
  ].join("\n");
  assert.deepEqual(placeholdersInCode(source, "x.tsx"), [
    { line: 2, text: "[[not copy]]" },
    { line: 3, text: "[[Client name]]" },
    { line: 4, text: "[[phone]]" },
    { line: 5, text: "[[JSX words]]" },
  ]);
  // A comment before a closing bracket, in JSX braces and at the end of the file is read too (template #71).
  const tricky = ["const a = [", "  1, // [[before bracket]]", "];", "export const El = () => <p>{/* [[in braces]] */}</p>;", "// [[at the end]]"].join("\n");
  assert.deepEqual(
    placeholdersInCode(tricky, "y.tsx").map((p) => p.text),
    ["[[before bracket]]", "[[in braces]]", "[[at the end]]"],
  );
});

test("every file of a feature that is off is skipped; the stuck-payment email only while nothing takes payment", () => {
  withRepo(
    {
      "src/content/booking.ts": 'export const b = "[[Booking words]]";',
      "src/content/forms/booking.json": '{ "title": "[[Form title]]" }',
      "src/content/gift-certificate.ts": 'export const g = "[[Certificate]]";',
      "src/content/stuck-payment-email.ts": 'export const s = "[[Stuck]]";',
    },
    (root) => {
      assert.deepEqual(findPlaceholders({ root, config: off }).problems, []);
      assert.equal(findPlaceholders({ root, config: off }).skipped.length, 4);
      const bookingOnly = { booking: on.booking, payments: null };
      assert.deepEqual(findPlaceholders({ root, config: bookingOnly }).problems, [
        "src/content/booking.ts:1  [[Booking words]]",
        "src/content/forms/booking.json  title  [[Form title]]",
        "src/content/stuck-payment-email.ts:1  [[Stuck]]",
      ]);
    },
  );
});

test("a placeholder left in a site.config.ts value fails", () => {
  withRepo({}, (root) => {
    const config = { ...off, business: { name: "[[Business name]]", tags: ["ok", "[[Tag]]"] } };
    assert.deepEqual(findPlaceholders({ root, config }).problems, [
      "site.config.ts  business.name still has the placeholder [[Business name]]",
      "site.config.ts  business.tags[1] still has the placeholder [[Tag]]",
    ]);
  });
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

test("a test file is never scanned: it is code that ships nowhere, and its fixtures may hold double brackets", () => {
  const files = {
    "src/content/pins.test.ts": `look('for (const [a, b] of [["x", "src/content/notice.json"]]) read(b);'); // [[note]]`,
    "src/app/page.test.tsx": "export const El = () => <p>[[JSX words]]</p>;",
    "src/content/testing.ts": 'export const title = "[[Real copy]]";',
  };
  withRepo(files, (root) => {
    assert.deepEqual(findPlaceholders({ root, config: off }).problems, ["src/content/testing.ts:1  [[Real copy]]"]);
  });
});

test("this site is live, so its launch gate passes: Cloudflare runs it first on main, and a failure there stops every deploy", () => {
  const gate = fileURLToPath(new URL("./check-placeholders.mjs", import.meta.url));
  const run = spawnSync(process.execPath, [gate], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
});
