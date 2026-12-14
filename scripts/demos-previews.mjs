// `npm run demos:previews`: after `npm run build`, photographs each live sample page (src/content/pages/demos--<id>.json) at 1280 wide
// and writes the pictures the /demos index shows, public/images/demos-index/<id>.webp and <id>-640.webp, plus their sizes in
// src/content/demos-previews.json. Rerun it after any sample page changes (docs/demos.md). It uses @playwright/test's chromium (or Google Chrome;
// set DEMOS_CHROME to its path, default /usr/bin/google-chrome) and `sharp`, the image library Next.js installs as an optional
// dependency. sharp is deliberately NOT declared in package.json (no new dependency), so it exists only where Next installed it.
// The clock is fixed to Monday 14 Dec 2026 so day-dependent marks (the fitness board's today column) do not change the pictures.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { startPreviewServer } from "./preview.mjs";

export const VIEWPORT = { width: 1280, height: 800 };
export const MAX_HEIGHT = 1800;
export const SMALL_WIDTH = 640;
export const MAX_BYTES = 300 * 1024;
export const OUT_IMAGES = "public/images/demos-index";
export const OUT_JSON = "src/content/demos-previews.json";

/** The ids of the live sample pages, from file names like demos--therapy.json, sorted. */
export function demoIds(files, statusOf) {
  return files
    .map((file) => /^demos--([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/.exec(file)?.[1])
    .filter((id) => id && statusOf(id) === "live")
    .sort();
}

/** The cropped height: the page's height, never more than MAX_HEIGHT. */
export function cropHeight(pageHeight) {
  return Math.max(1, Math.min(Math.round(pageHeight), MAX_HEIGHT));
}

/** The 640 variant's height keeps the proportions. */
export function smallHeight(width, height) {
  return Math.round((height * SMALL_WIDTH) / width);
}

/** One entry of demos-previews.json. */
export function entryFor(id, width, height) {
  return { src: `/images/demos-index/${id}.webp`, width, height, srcSmall: `/images/demos-index/${id}-640.webp` };
}

async function openBrowser() {
  const { chromium } = await import("@playwright/test");
  try {
    return await chromium.launch();
  } catch {
    return await chromium.launch({ executablePath: process.env.DEMOS_CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  }
}

async function encode(sharp, png, width, height, quality) {
  let q = quality;
  for (;;) {
    const buf = await sharp(png).extract({ left: 0, top: 0, width, height }).webp({ quality: q }).toBuffer();
    if (buf.length <= MAX_BYTES || q <= 40) return buf;
    q -= 8;
  }
}

async function main() {
  const root = process.cwd();
  const pagesDir = join(root, "src/content/pages");
  const statusOf = (id) => JSON.parse(readFileSync(join(pagesDir, `demos--${id}.json`), "utf8")).status;
  const ids = demoIds(readdirSync(pagesDir), statusOf);
  if (ids.length === 0) throw new Error("No live demos--<id>.json pages found.");
  const outDir = resolve(root, "out");
  if (!existsSync(join(outDir, "index.html"))) throw new Error("Run `npm run build` first.");
  const sharp = (await import("sharp")).default;
  mkdirSync(join(root, OUT_IMAGES), { recursive: true });
  const server = await startPreviewServer({ outDir, port: 0, host: "127.0.0.1" });
  const browser = await openBrowser();
  const result = {};
  try {
    const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: "reduce" });
    for (const id of ids) {
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date("2026-12-14T10:00:00"));
      await page.goto(`http://127.0.0.1:${server.port}/demos/${id}`, { waitUntil: "load" });
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < total; y += 600) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(60);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      const png = await page.screenshot({ fullPage: true });
      await page.close();
      const meta = await sharp(png).metadata();
      const height = cropHeight(meta.height ?? MAX_HEIGHT);
      const width = VIEWPORT.width;
      const big = await encode(sharp, png, width, height, 60);
      writeFileSync(join(root, OUT_IMAGES, `${id}.webp`), big);
      const smallH = smallHeight(width, height);
      const small = await sharp(big).resize({ width: SMALL_WIDTH, height: smallH }).webp({ quality: 55, effort: 6 }).toBuffer();
      writeFileSync(join(root, OUT_IMAGES, `${id}-640.webp`), small);
      result[id] = entryFor(id, width, height);
      console.log(`${id}: ${width}x${height}, ${Math.round(big.length / 1024)} KB, small ${Math.round(small.length / 1024)} KB`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  writeFileSync(join(root, OUT_JSON), `${JSON.stringify(result, null, 2)}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
