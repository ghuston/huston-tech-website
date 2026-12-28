/**
 * Draws the film: `node scripts/film/render.mjs [wide|tall|all] [--small] [--out=<folder>] [--music=<file>]`. Chrome photographs the stage frame by
 * frame and ffmpeg joins the frames with the music, into MP4 and WebM, with the poster of each cut. `--small` makes review copies (MP4 only); a track of your own goes in with --music and has
 * to be at the timeline's tempo. Chrome and ffmpeg come from the system (FILM_CHROME names the browser).
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { compose, wav } from "./music.mjs";
import { CUTS, FPS, FRAMES, SECONDS, at } from "./timeline.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "../..");
export const OUT = process.env.FILM_OUT ?? join(root, "out-film");
export const CHROME = process.env.FILM_CHROME ?? process.env.SHOWCASE_CHROME ?? "/opt/pw-browsers/chromium";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
const FONTS = { "display-outfit.woff2": "src/brand/edit-fonts/display-outfit.woff2", "accent-newsreader.woff2": "src/brand/font-files/accent-newsreader-latin.woff2" };
const TAKES = ["say", "three", "tap", "swap", "swapped", "yes", "ask", ...["page", "live", "undo", "home"].flatMap((name) => [name, `${name}-slim`])];

/** The stage's own server: its page, the timeline, the site's fonts and logo, and the takes. */
export async function serveStage() {
  const logs = {};
  for (const take of TAKES) {
    const log = join(OUT, "takes", take, "log.json");
    if (existsSync(log) && !process.argv.includes("--rough")) logs[take] = JSON.parse(readFileSync(log, "utf8"));
  }
  const server = createServer((request, response) => {
    const path = new URL(request.url, "http://stage").pathname;
    const [, first, ...rest] = path.split("/");
    const name = rest.join("/");
    const file = path === "/takes.json" ? null : first === "film" ? join(here, name) : first === "fonts" ? join(root, FONTS[name] ?? "none") : first === "brand" ? join(root, "public/brand", name) : first === "takes" ? join(OUT, "takes", name) : join(here, "stage", first || "index.html");
    if (path === "/takes.json") return void response.writeHead(200, { "content-type": TYPES[".json"] }).end(JSON.stringify(logs));
    if (path.includes("..") || !existsSync(file)) return void response.writeHead(404).end();
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

export async function openStage(browser, url, cut) {
  const page = await browser.newPage({ viewport: CUTS[cut], deviceScaleFactor: 1 });
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.goto(url);
  await page.waitForFunction("window.ready === true");
  return page;
}

/** The mix: the music (or a track of your own) at about -16 LUFS, its peak under -1.5 dBTP. */
export function mixMusic(own) {
  const raw = own ?? join(OUT, "music-raw.wav");
  if (!own) writeFileSync(raw, wav(compose()));
  const heard = spawnSync("ffmpeg", ["-hide_banner", "-i", raw, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const loud = Number(/I:\s+(-?[\d.]+) LUFS\n\s+Threshold/.exec(heard.slice(heard.lastIndexOf("Summary")))[1]);
  const mixed = join(OUT, "music.m4a");
  run(["-y", "-i", raw, "-t", String(SECONDS), "-af", `volume=${(-16 - loud).toFixed(2)}dB,alimiter=limit=0.8:level=false:attack=4:release=60`, "-ar", "48000", "-c:a", "aac", "-b:a", "160k", mixed]);
  return mixed;
}

export function run(args) {
  const done = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", ...args], { encoding: "utf8" });
  if (done.status !== 0) throw new Error(`ffmpeg failed: ${done.stderr}`);
}

/** The beat the poster shows: the hook, whole. */
const POSTER = 3.5;

async function film(cut, music, small, out) {
  const stage = await serveStage();
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await openStage(browser, stage.url, cut);
  const { width, height } = CUTS[cut];
  const size = small ? (cut === "wide" ? "1280:720" : "720:1280") : `${width}:${height}`;
  const file = join(out, `film-${cut}${small ? "-small" : ""}.mp4`);
  const webm = small ? [] : ["-pix_fmt", "yuv420p", "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-g", "240", "-row-mt", "1", "-tile-columns", "2", "-threads", "2", "-deadline", "good", "-cpu-used", "3", "-c:a", "libopus", "-b:a", "96k", "-shortest", file.replace(/mp4$/, "webm")];
  const join264 = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-i", music, "-vf", `scale=${size}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-preset", "slow", "-crf", small ? "25" : "22", "-c:a", "copy", "-shortest", "-movflags", "+faststart", file, ...webm], { stdio: ["pipe", "inherit", "inherit"] });
  const closed = new Promise((done, fail) => join264.on("close", (code) => (code ? fail(new Error(`ffmpeg ended with ${code}`)) : done())));
  for (let index = 0; index < FRAMES; index += 1) {
    await page.evaluate(([frame, name]) => window.frame(frame, name), [index, cut]);
    const shot = await page.screenshot({ type: "jpeg", quality: 94 });
    if (!join264.stdin.write(shot)) await new Promise((done) => join264.stdin.once("drain", done));
    if (index % 200 === 0) console.log(`${cut}: ${index} of ${FRAMES}`);
  }
  join264.stdin.end();
  await closed;
  if (!small) {
    await page.evaluate(([frame, name]) => window.frame(frame, name), [Math.round(at(POSTER) * FPS), cut]);
    const shot = join(OUT, `poster-${cut}.png`);
    await page.screenshot({ path: shot });
    run(["-y", "-i", shot, "-vf", `scale=${cut === "wide" ? "1280:720" : "720:1280"}:flags=lanczos`, "-c:v", "libwebp", "-quality", "84", join(out, `poster-${cut}.webp`)]);
  }
  await browser.close();
  stage.close();
  console.log(file);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const option = (name) => process.argv.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
  const which = process.argv[2] === "wide" || process.argv[2] === "tall" ? [process.argv[2]] : ["wide", "tall"];
  const out = option("out") ?? OUT;
  mkdirSync(out, { recursive: true });
  mkdirSync(OUT, { recursive: true });
  const music = mixMusic(option("music"));
  await Promise.all(which.map((cut) => film(cut, music, process.argv.includes("--small"), out)));
}
