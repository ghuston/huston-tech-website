/**
 * Checks a rendered film by numbers: `node scripts/film/check.mjs <film.mp4> <wide|tall>`. Every cut of the timeline is looked for in the picture (the
 * frame that differs most from the one before it) and every beat in the sound (where the loudness jumps), and both are held against the beat they
 * belong to. Prints one line a cut, the taps with the change that follows each, the loudness, and exits 1 if a cut is off its beat.
 */
import { spawnSync } from "node:child_process";
import { BEATS, CHANGES, FPS, SHOTS, TAPS, at } from "./timeline.mjs";

const [, , file] = process.argv;
const raw = (args) => spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", file, ...args, "-"], { maxBuffer: 2 ** 30 }).stdout;
const [w, h] = [64, 64];
const video = raw(["-vf", `scale=${w}:${h},format=rgb24`, "-f", "rawvideo"]);
const frames = Math.floor(video.length / (w * h * 3));
const change = [0];
for (let index = 1; index < frames; index += 1) {
  let sum = 0;
  for (let i = 0; i < w * h * 3; i += 1) sum += Math.abs(video[index * w * h * 3 + i] - video[(index - 1) * w * h * 3 + i]);
  change.push(sum / (w * h * 3));
}
let bad = 0;
const near = (frame, by) => {
  let best = frame;
  for (let index = Math.max(1, frame - by); index <= Math.min(frames - 1, frame + by); index += 1) if (change[index] > change[best]) best = index;
  return best;
};
console.log(`${frames} frames, ${(frames / FPS).toFixed(2)} s`);
for (const { from, name } of SHOTS.slice(1)) {
  const frame = near(Math.round(at(from) * FPS), 5);
  const off = frame / FPS - at(from);
  if (Math.abs(off) > 0.5 / FPS + 1e-6) bad += 1;
  console.log(`cut to ${name.padEnd(9)} beat ${String(from).padStart(2)} (bar ${Math.floor(from / 4) + 1}.${(from % 4) + 1})  ${at(from).toFixed(3)} s  picture ${(frame / FPS).toFixed(3)} s  off ${(off * 1000).toFixed(0)} ms  change ${change[frame].toFixed(1)}`);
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
for (let beat = 1; beat < BEATS - 8; beat += 1) {
  if (beat === 63) continue;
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
if (bad) {
  console.error(`${bad} cuts are off their beat.`);
  process.exitCode = 1;
}
