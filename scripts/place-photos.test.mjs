import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { findIncoming, parseLog, placePhotos, renderLog, slotProblem } from "./place-photos.mjs";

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

describe("place:photos license", () => {
  it("logs the candidate's own license, and Unsplash License when it names none", async () => {
    const dir = mkdtempSync(join(tmpdir(), "place-photos-license-"));
    try {
      const base = { width: 160, height: 100, shape: "3:2", alt: "", page: "/blog/x" };
      mkdirSync(join(dir, "src/content"), { recursive: true });
      mkdirSync(join(dir, "incoming/blog"), { recursive: true });
      writeFileSync(
        join(dir, "src/content/photo-slots.json"),
        JSON.stringify({
          slots: {
            "blog/px": { ...base, file: "/images/blog/px.webp", candidate: { url: "https://www.pexels.com/photo/a", photographer: "Bo", license: "Pexels License" } },
            "blog/un": { ...base, file: "/images/blog/un.webp", candidate: { url: "https://unsplash.com/photos/b", photographer: "Cy" } },
          },
        }),
      );
      const png = await sharp({ create: { width: 300, height: 200, channels: 3, background: "#2b6455" } }).png().toBuffer();
      writeFileSync(join(dir, "incoming/blog/px.png"), png);
      writeFileSync(join(dir, "incoming/blog/un.png"), png);
      await placePhotos({ root: dir, sharp, now: new Date("2026-12-16T10:00:00Z") });
      const rows = parseLog(readFileSync(join(dir, "docs/photo-log.md"), "utf8"));
      assert.equal(rows.get("blog/px")[5], "Pexels License");
      assert.equal(rows.get("blog/un")[5], "Unsplash License");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("place:photos safety", () => {
  const ok = { file: "/images/blog/a.webp" };
  it("accepts a normal slot", () => assert.equal(slotProblem("/r", "blog/a", ok), null));
  it("refuses a bad id, a path outside /images/, a .. path and a non-webp file", () => {
    assert.match(slotProblem("/r", "Blog/a", ok), /group\/name/);
    assert.match(slotProblem("/r", "blog/a", { file: "/files/a.webp" }), /\/images\//);
    assert.match(slotProblem("/r", "blog/a", { file: "/images/../../x.webp" }), /\.\./);
    assert.match(slotProblem("/r", "blog/a", { file: "/images/a.jpg" }), /\.webp/);
    assert.match(slotProblem("/r", "blog/a", {}), /\.webp/);
  });
  it("writes nothing when any slot is refused", async () => {
    const bad = mkdtempSync(join(tmpdir(), "place-bad-"));
    mkdirSync(join(bad, "src/content"), { recursive: true });
    mkdirSync(join(bad, "incoming/blog"), { recursive: true });
    writeFileSync(join(bad, "src/content/photo-slots.json"), JSON.stringify({ slots: { "blog/one": slotsFile.slots["blog/one"], "blog/evil": { ...slotsFile.slots["blog/one"], file: "/images/../../evil.webp" } } }));
    writeFileSync(join(bad, "incoming/blog/one.png"), await sharp({ create: { width: 50, height: 50, channels: 3, background: "#fff" } }).png().toBuffer());
    await assert.rejects(placePhotos({ root: bad, sharp }), /Nothing was written/);
    assert.ok(!existsSync(join(bad, "public")));
    assert.ok(!existsSync(join(bad, "docs")));
    rmSync(bad, { recursive: true, force: true });
  });
});

describe("the photo log's cells", () => {
  it("keeps a pipe and a backslash through a write and a read", () => {
    const row = ["blog/one", "/images/blog/one.webp", "/blog/x", "https://unsplash.com/photos/a", "Ann \\ Bo | Co", "Unsplash License", "2026-12-19"];
    const text = renderLog(new Map([[row[0], row]]));
    assert.deepEqual(parseLog(text).get("blog/one"), row);
    assert.deepEqual(parseLog(renderLog(parseLog(text))).get("blog/one"), row);
  });
});
