// A case study names its client quote by file name (src/site-blocks/case-studies). A quote the owner took out is left off the
// page without a word, so a name with a typo would be too: this test finds it.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const PAGES = new URL("./pages/", import.meta.url);
const QUOTES = new URL("./collections/testimonials/", import.meta.url);

test("every client quote a page names is a file in the testimonials collection", () => {
  const named = readdirSync(PAGES)
    .filter((name) => name.endsWith(".json"))
    .flatMap((name) => [...readFileSync(new URL(name, PAGES), "utf8").matchAll(/"testimonialId":\s*"([^"]+)"/g)].map(([, id]) => ({ name, id })));
  for (const { name, id } of named) assert.ok(existsSync(new URL(`${id.toLowerCase()}.json`, QUOTES)), `${name} names the quote "${id}", which has no file`);
});
