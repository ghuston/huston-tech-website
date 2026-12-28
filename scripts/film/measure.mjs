/**
 * Measures the words of one cut, for check.mjs: how large every big word is and how it stands out from what is really behind it (the stage is drawn,
 * the word's place and color are read, the word is taken away and its ground photographed), and how large the editor's own words
 * that must be read come out, from the sizes the takes noted. The limits are the brief's.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { camera, look } from "./camera.mjs";
import { CHROME, OUT, openStage, serveStage } from "./render.mjs";
import { CLOSE, CUTS, FPS, SHOTS, STRIPS, WORDS, at } from "./timeline.mjs";

/** The smallest big-word line; a button's words and the logo's name are not one, and the close's hosting line, its small print, has its own. The editor's words are held to 28 px in the tall cut, the one a phone shows. */
const SMALLEST = { wide: 0.06 * CUTS.wide.height, tall: 0.04 * CUTS.tall.height };
const EDITOR = 28;
const PRINT = 44;
/** Nothing to read in the tall cut's top 8% and lowest 12%: a phone's own bars are there. */
const FREE = { wide: [0, CUTS.wide.height], tall: [0.08 * CUTS.tall.height, 0.88 * CUTS.tall.height] };

const linear = (value) => (value <= 10.31475 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4);
const light = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

/** Every piece of text on the stage: its words, place, size, color and how opaque it is; then it is made invisible. */
function readWords() {
  const found = [];
  for (const layer of ["words", "close"]) {
    const walker = document.createTreeWalker(document.getElementById(layer), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.data.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      let alpha = 1;
      for (let up = node.parentElement; up; up = up.parentElement) alpha *= Number(getComputedStyle(up).opacity);
      const style = getComputedStyle(node.parentElement);
      found.push({ text: node.data.trim(), button: node.parentElement.className.includes("button"), size: Number.parseFloat(style.fontSize), color: style.color.match(/[\d.]+/g).slice(0, 3).map(Number), alpha, boxes: [...range.getClientRects()].map(({ x, y, width, height }) => ({ x, y, width, height })) });
    }
  }
  document.head.insertAdjacentHTML("beforeend", "<style id=bare>#words *, #close * { color: transparent !important; }</style>");
  return found;
}

export async function measure(cut) {
  const { width, height } = CUTS[cut];
  const [top, bottom] = FREE[cut];
  const lines = [];
  let bad = 0;
  const say = (ok, text) => {
    if (!ok) bad += 1;
    lines.push(`${text}${ok ? "" : "  TOO LOW"}`);
  };
  const stage = await serveStage();
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await openStage(browser, stage.url, cut);
  // Each set of words once it stands still, the sentence before it is said and after, and the close whole.
  const beats = [...new Set([...WORDS.map((entry) => Math.min(entry.from + 0.9, entry.to - 0.1)), 5.2, 10.6, 15.5, CLOSE.then - 0.3, CLOSE.logo - 1.1, 70])].sort((a, b) => a - b);
  for (const beat of beats) {
    await page.evaluate(([index, name]) => window.frame(index, name), [Math.round(at(beat) * FPS), cut]);
    const found = await page.evaluate(readWords);
    const shot = await page.screenshot();
    await page.evaluate(() => document.getElementById("bare").remove());
    const pixels = spawnSync("ffmpeg", ["-loglevel", "error", "-i", "-", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { input: shot, maxBuffer: 2 ** 28 }).stdout;
    const rows = new Map();
    for (const { text, button, size, color, alpha, boxes } of found) {
      let worst = 99;
      for (const box of boxes) {
        for (let y = Math.max(0, Math.floor(box.y)); y < Math.min(height, box.y + box.height); y += 3) {
          for (let x = Math.max(0, Math.floor(box.x)); x < Math.min(width, box.x + box.width); x += 3) {
            const from = (y * width + x) * 3;
            const ground = [pixels[from], pixels[from + 1], pixels[from + 2]];
            worst = Math.min(worst, contrast(color.map((value, step) => value * alpha + ground[step] * (1 - alpha)), ground));
          }
        }
      }
      // Words of one line that are drawn alike are one row of the list.
      const key = `${size}|${alpha.toFixed(2)}|${button}`;
      const row = rows.get(key) ?? { texts: [], worst: 99, size, alpha, button, from: height, to: 0, wide: 0 };
      row.texts.push(text);
      row.worst = Math.min(row.worst, worst);
      // The letters themselves, without the air a line has above and below.
      for (const box of boxes) row.wide = Math.max(row.wide, box.width);
      for (const box of boxes) [row.from, row.to] = [Math.min(row.from, box.y + (box.height - size) / 2), Math.max(row.to, box.y + (box.height + size) / 2)];
      rows.set(key, row);
    }
    for (const row of rows.values()) {
      const ok = row.worst >= 3 && row.from >= top && row.to <= bottom && row.size >= (row.button ? EDITOR : row.texts.join(" ") === CLOSE.words.hosting ? PRINT : SMALLEST[cut]);
      say(ok, `words at beat ${beat.toFixed(1)}: "${row.texts.join(" ")}"${row.alpha < 0.95 ? " (not said yet)" : ""}  ${row.size.toFixed(0)} px, contrast ${row.worst.toFixed(1)}, ${((row.wide / width) * 100).toFixed(0)}% wide, from ${row.from.toFixed(0)} to ${row.to.toFixed(0)}`);
    }
  }
  await browser.close();
  stage.close();

  const shots = camera(cut);
  for (const shot of shots) {
    const file = join(OUT, "takes", shot.take, "log.json");
    if (!existsSync(file)) continue;
    const { reads = [] } = JSON.parse(readFileSync(file, "utf8"));
    const list = reads.filter(({ beat }) => beat >= shot.from && beat < shot.to);
    for (const read of list) {
      const { win, view } = look(shot.keys, read.beat);
      const by = win[2] / view[2];
      const y = win[1] + (read.y - view[1]) * by;
      const x = win[0] - win[2] / 2 + (read.x - view[0]) * by;
      const seen = y >= win[1] && y + read.h * by <= Math.min(bottom, win[1] + win[3]) && x >= win[0] - win[2] / 2 && x + read.w * by <= win[0] + win[2] / 2;
      say(seen && (cut === "wide" || read.size * by >= EDITOR), `editor at beat ${read.beat}: ${read.what}  ${(read.size * by).toFixed(0)} px, at ${x.toFixed(0)}, ${y.toFixed(0)}${seen ? "" : "  NOT WHOLE IN THE PICTURE"}`);
    }
  }
  const three = join(OUT, "takes/three/log.json");
  if (existsSync(three)) {
    const { sizes, strips } = JSON.parse(readFileSync(three, "utf8"));
    const by = (cut === "tall" ? 900 : 830) / 390;
    for (const { name } of STRIPS) say(cut === "wide" || sizes[name] * by * (strips[name].zoom ?? 1) >= EDITOR, `strip ${name} at beat ${SHOTS.find((shot) => shot.name === "three").from + 4}: ${(sizes[name] * by * (strips[name].zoom ?? 1)).toFixed(0)} px`);
  }
  return { lines, bad };
}
