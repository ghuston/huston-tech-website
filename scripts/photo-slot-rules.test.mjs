import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { photoSlotProblems } from "./photo-slot-rules.mjs";

const slot = (file, alt = "") => ({ file, alt });
const run = (slots, uses = [], exists = () => false) => photoSlotProblems({ slots }, uses, exists);

describe("photo slot rules", () => {
  it("passes a clean slot file and a known use", () => {
    assert.deepEqual(run({ "blog/a": slot("/images/blog/a.webp") }, [{ where: "p.json", data: { body: [{ type: "photo", slot: "blog/a" }] } }]), []);
  });
  it("needs a .webp file under /images/ with no ..", () => {
    for (const file of ["/images/blog/a.jpg", "/files/a.webp", "/images/../a.webp", 5]) assert.equal(run({ "blog/a": slot(file) }).length, 1, String(file));
  });
  it("refuses an unknown slot id in a use and an empty alt on a placed slot", () => {
    assert.match(run({ "blog/a": slot("/images/a.webp") }, [{ where: "p.json", data: [{ type: "photo", slot: "blog/b" }] }])[0], /not in src\/content\/photo-slots.json/);
    assert.match(run({ "blog/a": slot("/images/a.webp") }, [], () => true)[0], /no alt text/);
    assert.deepEqual(run({ "blog/a": slot("/images/a.webp", "A desk") }, [], () => true), []);
  });
});
