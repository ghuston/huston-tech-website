// `npm run place:photos`: places photos from incoming/ into the slots named in src/content/photo-slots.json.
//
//   node scripts/place-photos.mjs [--dry-run] [--slot <group/name>]
//
// For each slot it looks for incoming/<group>/<name>.(jpg|jpeg|png|webp) (the blog group), or incoming/demos/<group>/<name>.* (any other
// group, a sample site's id). A file it finds is cropped to the slot's size, written as WebP under 450 KB with no hidden camera or
// location data, saved to public/<file>, and recorded in docs/photo-log.md. A missing file is only reported; the exit code stays 0.
// The image work uses sharp, which Next.js installs as an optional dependency (not a dependency of this repo).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

export const MAX_BYTES = 450 * 1024;
const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const HEADER = ["Slot", "File", "Page", "Photo page", "Photographer", "License", "Placed (UTC date)"];

const SLOT_RE = /^[a-z0-9-]+\/[a-z0-9-]+$/;

/** A plain-words problem with a slot id or its file path (or the place it would be written), or null. Checked before anything is read or written. */
export function slotProblem(root, id, slot) {
  if (!SLOT_RE.test(id)) return `The slot id "${id}" must look like group/name, in lowercase letters, digits and hyphens.`;
  const file = slot?.file;
  if (typeof file !== "string" || !file.startsWith("/images/") || file.includes("..") || !file.endsWith(".webp")) {
    return `Slot "${id}": its file must start with /images/, have no "..", and end in .webp.`;
  }
  const images = resolve(root, "public", "images") + sep;
  if (!resolve(root, "public", `.${file}`).startsWith(images)) return `Slot "${id}": its file would be written outside public/images/.`;
  return null;
}

/** The folder under incoming/ that holds a slot's group. */
export const groupDir = (group) => (group === "blog" ? join("incoming", "blog") : join("incoming", "demos", group));

/** The file in `dir` named `<name>` with an allowed extension (any letter case), or null. */
export function findIncoming(dir, name) {
  if (!existsSync(dir)) return null;
  const wanted = EXTENSIONS.map((ext) => `${name}${ext}`);
  const hit = readdirSync(dir).find((entry) => wanted.includes(entry.toLowerCase()));
  return hit === undefined ? null : join(dir, hit);
}

/** Cover-crops to width x height and encodes WebP, lowering the quality until it is under MAX_BYTES. Metadata is dropped. */
export async function encodeSlot(sharp, input, width, height) {
  let quality = 78;
  for (;;) {
    const buffer = await sharp(input).rotate().resize(width, height, { fit: "cover", position: "attention" }).webp({ quality }).toBuffer();
    if (buffer.length <= MAX_BYTES || quality <= 30) return buffer;
    quality -= 6;
  }
}

const cell = (text) => String(text ?? "").replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();

/** Splits a table row at its unescaped pipes and undoes `cell`'s escaping (a doubled backslash is one backslash, backslash-pipe a pipe). */
function splitRow(row) {
  const cells = [""];
  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === "\\" && (row[i + 1] === "\\" || row[i + 1] === "|")) cells[cells.length - 1] += row[++i];
    else if (ch === "|") cells.push("");
    else cells[cells.length - 1] += ch;
  }
  return cells;
}

/** The rows of an existing photo log, keyed by slot. */
export function parseLog(text) {
  const rows = new Map();
  for (const line of text.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = splitRow(line.slice(1, line.lastIndexOf("|"))).map((c) => c.trim());
    if (cells.length !== HEADER.length || cells[0] === HEADER[0] || /^-+$/.test(cells[0])) continue;
    rows.set(cells[0], cells);
  }
  return rows;
}

/** The photo log as markdown: a title, one line of help, and the table sorted by slot. */
export function renderLog(rows) {
  const lines = [
    "# Photo log",
    "",
    "Written by `npm run place:photos`. One row per placed slot; a re-run replaces the row.",
    "",
    `| ${HEADER.join(" | ")} |`,
    `| ${HEADER.map(() => "---").join(" | ")} |`,
    ...[...rows.values()].sort((a, b) => a[0].localeCompare(b[0])).map((r) => `| ${r.map(cell).join(" | ")} |`),
    "",
  ];
  return lines.join("\n");
}

/**
 * Places what it finds. Returns one result per slot: { slot, status: "placed" | "missing" | "would place", path, bytes? }.
 * `sharp` is the loaded module. Paths are under `root`.
 */
export async function placePhotos({ root, sharp, only = null, dryRun = false, now = new Date() }) {
  const slots = JSON.parse(readFileSync(join(root, "src/content/photo-slots.json"), "utf8")).slots;
  const logPath = join(root, "docs/photo-log.md");
  const rows = existsSync(logPath) ? parseLog(readFileSync(logPath, "utf8")) : new Map();
  const results = [];
  if (only !== null && !SLOT_RE.test(only)) throw new Error(`The slot id "${only}" must look like group/name, in lowercase letters, digits and hyphens.`);
  const ids = Object.keys(slots).filter((id) => only === null || id === only);
  if (only !== null && ids.length === 0) throw new Error(`There is no slot "${only}" in src/content/photo-slots.json.`);
  for (const id of ids) {
    const problem = slotProblem(root, id, slots[id]);
    if (problem !== null) throw new Error(`${problem} Nothing was written.`);
  }
  for (const id of ids) {
    const slot = slots[id];
    const [group, name] = id.split("/");
    const dir = join(root, groupDir(group));
    const found = findIncoming(dir, name);
    if (found === null) {
      results.push({ slot: id, status: "missing", path: join(groupDir(group), `${name}.jpg|jpeg|png|webp`) });
      continue;
    }
    if (dryRun) {
      results.push({ slot: id, status: "would place", path: found });
      continue;
    }
    const buffer = await encodeSlot(sharp, found, slot.width, slot.height);
    const target = join(root, "public", slot.file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, buffer);
    const candidate = slot.candidate ?? {};
    rows.set(id, [id, slot.file, slot.page, candidate.url ?? "", candidate.photographer ?? "", typeof candidate.license === "string" && candidate.license !== "" ? candidate.license : "Unsplash License", now.toISOString().slice(0, 10)]);
    results.push({ slot: id, status: "placed", path: slot.file, bytes: buffer.length });
  }
  if (!dryRun && results.some((r) => r.status === "placed")) {
    mkdirSync(dirname(logPath), { recursive: true });
    writeFileSync(logPath, renderLog(rows));
  }
  return results;
}

export function parseArgs(argv) {
  const args = { dryRun: false, only: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--dry-run") args.dryRun = true;
    else if (argv[i] === "--slot") {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("-")) return { error: "--slot needs a slot id such as blog/late-night-search" };
      args.only = value;
      i += 1;
    } else return { error: `Unknown option ${argv[i]}. Options: --dry-run, --slot <group/name>` };
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.error) {
    console.error(args.error);
    process.exit(2);
  }
  let sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    console.error("The image tool (sharp) is not installed. Run `npm ci`, then try again.");
    process.exit(1);
  }
  let results;
  try {
    results = await placePhotos({ root: process.cwd(), sharp, only: args.only, dryRun: args.dryRun });
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
  for (const r of results) {
    if (r.status === "missing") console.log(`missing  ${r.slot}: looked for ${r.path}`);
    else if (r.status === "would place") console.log(`would place  ${r.slot}: from ${r.path}`);
    else console.log(`placed   ${r.slot}: ${r.path} (${Math.round(r.bytes / 1024)} KB)`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
