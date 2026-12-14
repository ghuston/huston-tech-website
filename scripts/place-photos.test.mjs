import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { findIncoming, parseLog, placePhotos } from "./place-photos.mjs";

const sharp = (await import("sharp")).default;
const slotsFile = {
  slots: {
    "blog/one": { file: "/images/blog/one.webp", width: 160, height: 100, shape: "3:2", alt: "", page: "/blog/x", candidate: { url: "https://unsplash.com/photos/a", photographer: "Ann" } },
    "blog/two": { file: "/images/blog/two.webp", width: 160, height: 100, shape: "3:2", alt: "", page: "/blog/x", candidate: { url: "", photographer: "" } },
  },
};
let root;

before(async () => {
  root = mkdtempSync(join(tmpdir(), "place-photos-"));
  mkdirSync(join(root, "src/content"), { recursive: true });
  mkdirSync(join(root, "incoming/blog"), { recursive: true });
  writeFileSync(join(root, "src/content/photo-slots.json"), JSON.stringify(slotsFile));
  const png = await sharp({ create: { width: 400, height: 400, channels: 3, background: "#2b6455" } }).withMetadata({ exif: { IFD0: { Copyright: "secret" } } }).png().toBuffer();
  writeFileSync(join(root, "incoming/blog/ONE.PNG"), png);
});
after(() => rmSync(root, { recursive: true, force: true }));

describe("place:photos", () => {
  it("finds a file by name in any letter case", () => {
    assert.ok(findIncoming(join(root, "incoming/blog"), "one")?.endsWith("ONE.PNG"));
    assert.equal(findIncoming(join(root, "incoming/blog"), "two"), null);
  });

  it("places a found photo as a cropped, small WebP, logs it and reports the missing one", async () => {
    const results = await placePhotos({ root, sharp, now: new Date("2026-12-14T10:00:00Z") });
    assert.deepEqual(results.map((r) => [r.slot, r.status]), [["blog/one", "placed"], ["blog/two", "missing"]]);
    assert.match(results[1].path, /incoming\/blog\/two\.jpg\|jpeg\|png\|webp$/);
    const file = join(root, "public/images/blog/one.webp");
    const meta = await sharp(file).metadata();
    assert.equal(meta.format, "webp");
    assert.equal(meta.width, 160);
    assert.equal(meta.height, 100);
    assert.equal(meta.exif, undefined);
    assert.ok(statSync(file).size < 450 * 1024);
    assert.ok(!existsSync(join(root, "public/images/blog/two.webp")));
    const rows = parseLog(readFileSync(join(root, "docs/photo-log.md"), "utf8"));
    assert.deepEqual([...rows.keys()], ["blog/one"]);
    assert.deepEqual(rows.get("blog/one"), ["blog/one", "/images/blog/one.webp", "/blog/x", "https://unsplash.com/photos/a", "Ann", "Unsplash License", "2026-12-14"]);
  });

  it("replaces a slot's row on a re-run and keeps rows sorted", async () => {
    writeFileSync(join(root, "incoming/blog/two.jpg"), await sharp({ create: { width: 300, height: 200, channels: 3, background: "#994d34" } }).jpeg().toBuffer());
    await placePhotos({ root, sharp, now: new Date("2026-12-15T10:00:00Z") });
    const text = readFileSync(join(root, "docs/photo-log.md"), "utf8");
    const rows = parseLog(text);
    assert.deepEqual([...rows.keys()], ["blog/one", "blog/two"]);
    assert.equal(rows.get("blog/one")[6], "2026-12-15");
    assert.equal(text.split("\n").filter((l) => l.startsWith("| blog/one")).length, 1);
  });

  it("does nothing with --dry-run and refuses an unknown slot", async () => {
    rmSync(join(root, "public"), { recursive: true });
    const results = await placePhotos({ root, sharp, dryRun: true });
    assert.deepEqual(results.map((r) => r.status), ["would place", "would place"]);
    assert.ok(!existsSync(join(root, "public")));
    await assert.rejects(placePhotos({ root, sharp, only: "blog/nope" }), /no slot/);
  });
});
