/**
 * A contact sheet of a rendered film: `node scripts/film/sheet.mjs <film.mp4> <wide|tall> <out.png> [from-to ...]`. One still a second, or, with
 * stretches of seconds named (`2.2-3.4 10.8-13.8`), eight a second of those, each stretch from a new row, to judge the movement by.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { run } from "./render.mjs";
import { CUTS, SECONDS } from "./timeline.mjs";

const [, , film, cut, out, ...stretches] = process.argv;
const [width, columns] = cut === "wide" ? [560, stretches.length ? 8 : 6] : [340, 11];
/** The moments of the sheet, `null` for an empty place at the end of a stretch's row. */
const moments = stretches.length ? [] : Array.from({ length: Math.ceil(SECONDS) }, (_, second) => second);
for (const stretch of stretches) {
  const [from, to] = stretch.split("-").map(Number);
  for (let step = 0; from + step / 8 <= to + 1e-6; step += 1) moments.push(from + step / 8);
  while (moments.length % columns) moments.push(null);
}
const folder = mkdtempSync(join(tmpdir(), "film-sheet-"));
for (const [step, moment] of moments.entries()) {
  const file = join(folder, `${String(step).padStart(3, "0")}.png`);
  if (moment === null) run(["-y", "-f", "lavfi", "-i", `color=black:s=${width}x${Math.round((width * CUTS[cut].height) / CUTS[cut].width / 2) * 2}`, "-frames:v", "1", file]);
  else run(["-y", "-ss", String(moment), "-i", film, "-frames:v", "1", "-vf", `scale=${width}:-2`, file]);
}
run(["-y", "-i", join(folder, "%03d.png"), "-vf", `tile=${columns}x${Math.ceil(moments.length / columns)}:padding=8:margin=8:color=black`, "-frames:v", "1", out]);
rmSync(folder, { recursive: true });
