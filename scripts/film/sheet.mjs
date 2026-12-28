/** A contact sheet of a rendered film, one still a second: `node scripts/film/sheet.mjs <film.mp4> <wide|tall> <out.png>`. */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { run } from "./render.mjs";
import { SECONDS } from "./timeline.mjs";

const [, , film, cut, out] = process.argv;
const count = Math.ceil(SECONDS);
const [width, columns] = cut === "wide" ? [560, 6] : [340, 11];
const folder = mkdtempSync(join(tmpdir(), "film-sheet-"));
for (let second = 0; second < count; second += 1) run(["-y", "-ss", String(second), "-i", film, "-frames:v", "1", "-vf", `scale=${width}:-2`, join(folder, `${String(second).padStart(2, "0")}.png`)]);
run(["-y", "-i", join(folder, "%02d.png"), "-vf", `tile=${columns}x${Math.ceil(count / columns)}:padding=8:margin=8:color=black`, "-frames:v", "1", out]);
rmSync(folder, { recursive: true });
