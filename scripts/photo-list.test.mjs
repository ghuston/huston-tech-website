import { test } from "node:test";
import assert from "node:assert/strict";
import { renderPhotoList } from "./photo-list.mjs";

const slot = (over = {}) => ({
  file: "/images/blog/a.webp",
  width: 1600,
  height: 1067,
  shape: "3:2",
  alt: "A phone on a table",
  page: "/blog/post",
  candidate: { url: "https://unsplash.com/photos/x", photographer: "Ann" },
  ...over,
});

test("one table per group, one row per slot, with the file name, folder, size and candidate", () => {
  const md = renderPhotoList({ "therapy/hero": slot({ page: "/demos/therapy", note: "check the mirror" }), "blog/a": slot() });
  assert.match(md, /## blog\n/);
  assert.match(md, /## therapy\n/);
  assert.ok(md.indexOf("## blog") < md.indexOf("## therapy"), "groups are sorted");
  assert.match(md, /\| `blog\/a` \| \/blog\/post \| `a\.jpg` \| `incoming\/blog\/` \| 1600 x 1067 \(3:2\) \| https:\/\/unsplash\.com\/photos\/x \| Ann \| A phone on a table \|  \|/);
  assert.match(md, /`incoming\/demos\/therapy\/`.*check the mirror/);
});

test("a slot with no candidate says to search, and a pipe in a cell cannot break the table", () => {
  const md = renderPhotoList({ "blog/b": slot({ alt: "A | B", candidate: { url: "", photographer: "" } }) });
  assert.match(md, /none found: search Unsplash \| not shown \| A \\\| B/);
});
