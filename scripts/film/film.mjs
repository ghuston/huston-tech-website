/**
 * The whole film in one command: `npm run film [-- --out=<folder>] [--place]`. Builds the set if the site or the editor changed, shoots every take, draws both cuts
 * and their small copies, checks both by numbers, and lays out the contact sheets. Everything goes to out-film/, or to the folder named; ends with 1
 * if a check fails. `--place` then puts the site's files (both cuts, their posters) in public/showcase/film/ and the music beside this script, if every check passed. The takes show days near today (the answers were given for the week of 28 December 2026): a take stops when a day it needs has passed.
 */
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { OUT } from "./render.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.argv.find((arg) => arg.startsWith("--out="))?.slice(6) ?? OUT;
/** The stretches of the film whose movement the third sheet shows, in seconds. */
const MOVES = ["0-3", "16-18.3", "20.5-34"];
mkdirSync(out, { recursive: true });

function step(script, args = [], keep = false) {
  const done = spawnSync(process.execPath, [...process.execArgv, join(here, script), ...args], { stdio: ["ignore", keep ? "pipe" : "inherit", keep ? "pipe" : "inherit"], encoding: "utf8" });
  if (done.status !== 0 && !keep) throw new Error(`${script} ${args.join(" ")} failed.`);
  return done;
}

const started = Date.now();
step("takes.mjs");
step("render.mjs", ["all", `--out=${out}`]);
step("render.mjs", ["all", "--small", `--out=${out}`]);
for (const cut of ["wide", "tall"]) {
  const film = join(out, `film-${cut}.mp4`);
  const { status, stdout, stderr } = step("check.mjs", [film, cut], true);
  writeFileSync(join(out, `check-${cut}.txt`), stdout + stderr);
  console.log(`check ${cut}: ${status === 0 ? "passed" : `FAILED, see ${join(out, `check-${cut}.txt`)}`}`);
  if (status !== 0) process.exitCode = 1;
  step("sheet.mjs", [film, cut, join(out, `sheet-${cut}.png`)]);
}
step("sheet.mjs", [join(out, "film-wide.mp4"), "wide", join(out, "sheet-moves.png"), ...MOVES]);
/** The site's files, each with the most it may weigh. */
const SITE = ["wide", "tall"].flatMap((cut) => [[`film-${cut}.mp4`, 6e6], [`film-${cut}.webm`, 5e6], [`poster-${cut}.webp`, 120e3]]);
for (const [name, most] of SITE) {
  const { size } = statSync(join(out, name));
  console.log(`${name}: ${(size / 1000).toFixed(0)} KB${size > most ? ", TOO LARGE" : ""}`);
  if (size > most) process.exitCode = 1;
}
if (process.argv.includes("--place")) {
  if (process.exitCode) throw new Error("A check failed: nothing was placed.");
  const place = fileURLToPath(new URL("../../public/showcase/film/", import.meta.url));
  mkdirSync(place, { recursive: true });
  for (const [name] of SITE) cpSync(join(out, name), join(place, name));
  cpSync(join(OUT, "music.m4a"), join(here, "music.m4a"));
  console.log(`Placed in ${place}`);
}
console.log(`The film is in ${out} (${Math.round((Date.now() - started) / 60_000)} minutes)`);
