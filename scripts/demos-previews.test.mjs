import assert from "node:assert/strict";
import { test } from "node:test";
import { cropHeight, demoIds, entryFor, smallHeight } from "./demos-previews.mjs";

test("demoIds keeps live demo pages only, sorted", () => {
  const files = ["demos.json", "demos--therapy.json", "demos--fitness.json", "demos--old.json", "home.json", "demos--home-services.json"];
  assert.deepEqual(demoIds(files, (id) => (id === "old" ? "archived" : "live")), ["fitness", "home-services", "therapy"]);
});

test("cropHeight caps at 3200", () => {
  assert.equal(cropHeight(5000), 3200);
  assert.equal(cropHeight(2100.4), 2100);
});

test("smallHeight and entryFor", () => {
  assert.equal(smallHeight(1280, 3200), 1600);
  assert.deepEqual(entryFor("a", 1280, 3000), { src: "/images/demos-index/a.webp", width: 1280, height: 3000, srcSmall: "/images/demos-index/a-640.webp" });
});
