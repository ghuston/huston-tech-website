/**
 * Checks a rendered film by numbers: `node scripts/film/check.mjs <film.mp4> <wide|tall>`. Every cut of the timeline is looked for in the picture (the
 * frame that differs most from the one before it, or, where a take scrolls into the cut, the one where the words change) and every beat in the sound (where the loudness jumps), and both are held against the beat they
 * belong to. Prints one line a cut, the taps with the change that follows each, the loudness, and exits 1 if a cut is off its beat
 * or a tap is out of the picture (by the takes' logs and camera.mjs), or a word is too small, too pale or where a phone's own bars are (measure.mjs).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { camera, look } from "./camera.mjs";
import { OUT } from "./render.mjs";
import { measure } from "./measure.mjs";
import { CHANGES, CLOSE, CUTS, FPS, SHOTS, TAPS, at } from "./timeline.mjs";

const [, , file, cut] = process.argv;
if (!CUTS[cut]) throw new Error("Name the cut: wide or tall.");
const raw = (args) => spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", file, ...args, "-"], { maxBuffer: 2 ** 30 }).stdout;
const [w, h] = [64, 64];
const video = raw(["-vf", `scale=${w}:${h},format=rgb24`, "-f", "rawvideo"]);
const frames = Math.floor(video.length / (w * h * 3));
const change = [0];
/** The same, over the part of the picture that holds only the big words. */
const said = [0];
const inWords = (i) => (cut === "tall" ? Math.floor(i / 3 / w) < h * 0.24 : Math.floor(i / 3) % w < w * 0.3);
for (let index = 1; index < frames; index += 1) {
  let [sum, words] = [0, 0];
  for (let i = 0; i < w * h * 3; i += 1) {
    const by = Math.abs(video[index * w * h * 3 + i] - video[(index - 1) * w * h * 3 + i]);
    sum += by;
    if (inWords(i)) words += by;
  }
  change.push(sum / (w * h * 3));
  said.push(words / (w * h * 3));
}
let bad = 0;
const near = (frame, by, list = change) => {
  let best = frame;
  for (let index = Math.max(1, frame - by); index <= Math.min(frames - 1, frame + by); index += 1) if (list[index] > list[best]) best = index;
  return best;
};
console.log(`${frames} frames, ${(frames / FPS).toFixed(2)} s`);
for (const { from, name } of SHOTS.slice(1).filter((shot) => !shot.soft)) {
  const beat = Math.round(at(from) * FPS);
  let frame = near(beat, 5);
  // Where the editor itself scrolls fast into the cut, that is the bigger change: there the words' part, which no take reaches, tells the cut.
  const byWords = frame !== beat && near(beat, 5, said) === beat && said[beat] > 2 * Math.max(said[beat - 1], 0.01);
  if (byWords) frame = beat;
  const off = frame / FPS - at(from);
  if (Math.abs(off) > 0.5 / FPS + 1e-6) bad += 1;
  console.log(`cut to ${name.padEnd(9)} beat ${String(from).padStart(2)} (bar ${Math.floor(from / 4) + 1}.${(from % 4) + 1})  ${at(from).toFixed(3)} s  picture ${(frame / FPS).toFixed(3)} s  off ${(off * 1000).toFixed(0)} ms  change ${change[frame].toFixed(1)}${byWords ? `  (by the words: ${said[frame].toFixed(2)}, the frame before ${said[frame - 1].toFixed(2)}; the take scrolls into this cut)` : ""}`);
}
// Every tap is in the picture, and in the tall cut above the part a phone's own buttons cover.
const floor = cut === "tall" ? 1690 : CUTS.wide.height - 30;
for (const { beat, take, what } of TAPS) {
  const shot = camera(cut).find((entry) => (entry.as ?? entry.take) === take && beat >= entry.from && beat < entry.to);
  const file = join(OUT, "takes", shot?.take ?? take, "log.json");
  const place = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).taps.find((entry) => entry.beat === beat) : null;
  if (!shot || !place) {
    bad += 1;
    console.log(`tap at beat ${beat} (${what}): no take or no shot shows it`);
    continue;
  }
  const { win, view } = look(shot.keys, beat);
  const by = win[2] / view[2];
  const [x, y] = [win[0] - win[2] / 2 + (place.x - view[0]) * by, win[1] + (place.y - view[1]) * by];
  const seen = x > win[0] - win[2] / 2 && x < win[0] + win[2] / 2 && y > win[1] && y < Math.min(floor, win[1] + win[3]);
  if (!seen) bad += 1;
  console.log(`tap at beat ${beat} (${what}): at ${x.toFixed(0)}, ${y.toFixed(0)}${seen ? "" : "  OUT OF THE PICTURE"}`);
}
for (const { beat, after, what } of CHANGES) {
  const tap = TAPS.find((entry) => entry.beat === after);
  console.log(`tap ${at(after).toFixed(2)} s (beat ${after}, ${tap.what}) -> change ${at(beat).toFixed(2)} s (beat ${beat}, ${what})`);
}

const RATE = 8000;
const sound = raw(["-ac", "1", "-ar", String(RATE), "-f", "s16le"]);
const hop = RATE / 200;
const level = [];
for (let i = 0; i + hop * 2 <= sound.length / 2; i += hop) {
  let sum = 0;
  for (let k = 0; k < hop; k += 1) sum += sound.readInt16LE((i + k) * 2) ** 2;
  level.push(Math.log(1 + Math.sqrt(sum / hop)));
}
const offs = [];
for (let beat = 1; beat <= CLOSE.logo; beat += 1) {
  if (beat === CLOSE.logo - 1) continue; // the breath
  const middle = Math.round(at(beat) * 200);
  let best = middle;
  for (let i = middle - 12; i <= middle + 12; i += 1) if ((level[i + 1] ?? 0) - level[i - 1] > (level[best + 1] ?? 0) - level[best - 1]) best = i;
  offs.push(best / 200 - at(beat));
}
const sorted = offs.map(Math.abs).sort((a, b) => a - b);
console.log(`sound: ${offs.length} beats, middle distance to the nearest rise ${(sorted[Math.floor(sorted.length / 2)] * 1000).toFixed(0)} ms, 9 in 10 within ${(sorted[Math.floor(sorted.length * 0.9)] * 1000).toFixed(0)} ms`);
const heard = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const summary = heard.slice(heard.lastIndexOf("Summary"));
console.log(`loudness ${/I:\s+(\S+) LUFS/.exec(summary)[1]} LUFS, true peak ${/Peak:\s+(\S+) dBFS/.exec(summary)[1]} dBTP`);
const read = await measure(cut);
bad += read.bad;
console.log(read.lines.join("\n"));
console.log(`${(statSync(file).size / 1e6).toFixed(2)} MB`);
if (bad) {
  console.error(`${bad} of these are wrong: a cut off its beat, a tap out of the picture, or words marked above.`);
  process.exitCode = 1;
}
