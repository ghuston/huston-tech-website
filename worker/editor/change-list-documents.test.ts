import assert from "node:assert/strict";
import test from "node:test";
import { bodyLength, partLines } from "./change-list-documents.ts";
import type { Ctx } from "./change-list.ts";

const ctx = {} as Ctx;
const figures = { type: "figures", items: [{ value: "73%", label: "of people used a phone", source: "BrightLocal, 2026" }, { value: "72%", label: "look at three" }] };
const chart = { type: "chart", title: "Top reasons", unit: "%", bars: [{ label: "Information", value: 32 }, { label: "Reviews", value: 30 }], summary: "Information led.", source: { text: "BrightLocal", href: "https://example.com/x" } };

test("figures print one readable line each", () => {
  assert.deepEqual(partLines(figures, 2, ctx), ["Part 2 (figures):", "  Figure: 73% of people used a phone (BrightLocal, 2026)", "  Figure: 72% look at three"]);
});

test("a chart prints its title, one line per bar, the summary and the source", () => {
  const lines = partLines(chart, 3, ctx);
  assert.equal(lines[0], 'Part 3 (chart): Chart: "Top reasons"');
  assert.ok(lines.includes("  Information: 32%") && lines.includes("  Reviews: 30%"), lines.join("\n"));
  assert.ok(lines.some((l) => l.includes("Information led.")) && lines.some((l) => l.includes("BrightLocal (https://example.com/x)")));
});

test("a slot photo names its slot and caption", () => {
  assert.deepEqual(partLines({ type: "photo", slot: "blog/late-night-search", caption: "At night" }, 1, ctx), ['Part 1 (photo): Photo slot blog/late-night-search, caption: "At night"']);
  assert.deepEqual(partLines({ type: "photo", slot: "blog/late-night-search" }, 1, ctx), ["Part 1 (photo): Photo slot blog/late-night-search"]);
});

test("figures and charts count toward the body length", () => {
  assert.equal(bodyLength([figures]), "73%".length + "of people used a phone".length + "BrightLocal, 2026".length + "72%".length + "look at three".length);
  assert.equal(bodyLength([chart]), "Top reasons".length + "Information".length + "Reviews".length + "Information led.".length + "BrightLocal".length);
});
