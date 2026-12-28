// Launch gate: fails while any unresolved placeholder or unset provider setting remains.
// Run with `npm run check:placeholders` (also used by `npm run build:launch`).
//
// A placeholder is a [[...]] inside a piece of copy: a JSON string value, a TypeScript string or JSX text, or a line of
// Markdown, or a comment in a TypeScript file. A JSON array such as [["09:00", "17:00"]] (opening hours) is data, not a
// placeholder. Content that belongs to a feature switched off in site.config.ts (`featureFiles` below) is reported as
// skipped, with the reason, and does not fail. The values in site.config.ts are scanned too.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const PLACEHOLDER = /\[\[[^\]]+\]\]/g;

/**
 * Content files that belong to a feature in site.config.ts. While the feature is off the files are not shipped or shown, so
 * their placeholders are skipped. Skipped by exact path only: pages, other forms, collections and catalog files are always
 * checked. (The template's list, huston-logic/site-template #71.)
 */
const featureGroups = [
  {
    files: ["src/content/booking.json", "src/content/booking.ts", "src/content/booking-emails.ts", "src/content/forms/booking.json"],
    isOn: (config) => config.booking !== null,
    reason: "booking is off (site.config.ts booking is null)",
  },
  {
    files: ["src/content/gift-cards.json", "src/content/gift-cards.ts", "src/content/gift-card-emails.ts", "src/content/gift-certificate.ts"],
    isOn: (config) => config.payments !== null,
    reason: "gift cards are off: they need payments, and site.config.ts payments is null",
  },
  {
    files: ["src/content/stuck-payment-email.ts"],
    isOn: (config) => config.payments !== null || config.booking !== null,
    reason: "nothing takes payment: site.config.ts payments and booking are both null",
  },
];

export const featureFiles = featureGroups.flatMap(({ files, ...rest }) => files.map((file) => ({ file, ...rest })));

/** Every [[...]] inside a string (a value or a key) of a JSON document, with its path. */
export function placeholdersInJson(text) {
  const found = [];
  const walk = (value, path) => {
    if (typeof value === "string") {
      for (const match of value.matchAll(PLACEHOLDER)) found.push({ path, text: match[0] });
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, `${path}[${i}]`));
    } else if (value && typeof value === "object") {
      for (const [key, item] of Object.entries(value)) {
        const itemPath = path ? `${path}.${key}` : key;
        for (const match of key.matchAll(PLACEHOLDER)) found.push({ path: itemPath, text: match[0] });
        walk(item, itemPath);
      }
    }
  };
  walk(JSON.parse(text), "");
  return found;
}

/** Every [[...]] inside a string literal, template text or JSX text of a TypeScript file, with its line. */
export function placeholdersInCode(text, fileName) {
  const kind = fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, kind);
  const found = [];
  const visit = (node) => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      const start = node.getStart(source);
      for (const match of node.getText(source).matchAll(PLACEHOLDER)) {
        const { line } = source.getLineAndCharacterOfPosition(start + match.index);
        found.push({ line: line + 1, text: match[0] });
      }
    }
    // Comments are prose, and the line-by-line check this replaced counted them, so they stay counted. getChildren
    // includes punctuation tokens, whose leading trivia holds comments forEachChild would miss (before `]`, in JSX braces).
    addComments(ts.getLeadingCommentRanges(text, node.getFullStart()));
    addComments(ts.getTrailingCommentRanges(text, node.getEnd()));
    for (const child of node.getChildren(source)) visit(child);
  };
  const commentStarts = new Set();
  const addComments = (ranges) => {
    for (const range of ranges ?? []) {
      if (commentStarts.has(range.pos)) continue;
      commentStarts.add(range.pos);
      for (const match of text.slice(range.pos, range.end).matchAll(PLACEHOLDER)) {
        const { line } = source.getLineAndCharacterOfPosition(range.pos + match.index);
        found.push({ line: line + 1, text: match[0] });
      }
    }
  };
  visit(source);
  addComments(ts.getLeadingCommentRanges(text, source.endOfFileToken.getFullStart()));
  found.sort((a, b) => a.line - b.line);
  return found;
}

function placeholdersInLines(text) {
  return text.split("\n").flatMap((line, i) => [...line.matchAll(PLACEHOLDER)].map((match) => ({ line: i + 1, text: match[0] })));
}

function listFiles(dir) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return listFiles(full);
    // A test file is code that ships nowhere: its fixtures may hold double brackets.
    return /\.(ts|tsx|md|mdx|json)$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [full] : [];
  });
}

/**
 * Scans the copy (src/content and src/app; components and lib hold no copy) for placeholders.
 * Returns `problems` (each fails the launch) and `skipped` (one line per file of a feature that is off).
 */
export function findPlaceholders({ root, config }) {
  const problems = [];
  const skipped = [];
  const files = [join(root, "src", "content"), join(root, "src", "app")].flatMap(listFiles).sort();
  for (const full of files) {
    const file = relative(root, full).split(sep).join("/");
    const text = readFileSync(full, "utf8");
    let lines;
    if (file.endsWith(".json")) {
      let found;
      try {
        found = placeholdersInJson(text);
      } catch (error) {
        problems.push(`${file}  is not valid JSON (${error.message})`);
        continue;
      }
      lines = found.map((p) => `${file}  ${p.path}  ${p.text}`);
    } else if (/\.tsx?$/.test(file)) {
      lines = placeholdersInCode(text, file).map((p) => `${file}:${p.line}  ${p.text}`);
    } else {
      lines = placeholdersInLines(text).map((p) => `${file}:${p.line}  ${p.text}`);
    }
    if (lines.length === 0) continue;
    const feature = featureFiles.find((f) => f.file === file);
    if (feature && !feature.isOn(config)) {
      skipped.push(`${file}: ${lines.length} placeholder${lines.length === 1 ? "" : "s"} not counted: ${feature.reason}`);
    } else {
      problems.push(...lines);
    }
  }
  scanConfig(config, "", problems);
  return { problems, skipped };
}

/** Every [[...]] left in a value of site.config.ts. */
function scanConfig(value, path, problems) {
  if (typeof value === "string") {
    for (const match of value.matchAll(PLACEHOLDER)) problems.push(`site.config.ts  ${path} still has the placeholder ${match[0]}`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => scanConfig(v, `${path}[${i}]`, problems));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) scanConfig(v, path ? `${path}.${k}` : k, problems);
  }
}

/** Provider settings and Grant's open decisions, read from this site's content files. */
function settingsProblems(root) {
  const problems = [];
  const providersFile = readFileSync(join(root, "src", "content", "providers.ts"), "utf8");
  for (const key of ["email", "schedulerUrl", "turnstileSiteKey"]) {
    if (!new RegExp(`^\\s*${key}:`, "m").test(providersFile)) {
      problems.push(`src/content/providers.ts  ${key} is missing`);
    } else if (new RegExp(`^\\s*${key}:\\s*null`, "m").test(providersFile)) {
      problems.push(`src/content/providers.ts  ${key} is still null (provider/value not chosen)`);
    }
  }

  const site = readFileSync(join(root, "src", "content", "site.ts"), "utf8");
  const decisionLabels = {
    lineArtStyle: "line-art style (geometric framework icons by default)",
  };
  for (const [key, label] of Object.entries(decisionLabels)) {
    if (new RegExp(`${key}:\\s*false`).test(site)) {
      problems.push(`src/content/site.ts  decisionsConfirmed.${key} is false: not yet confirmed by Grant (${label})`);
    }
  }
  return problems;
}

async function main() {
  const root = new URL("..", import.meta.url).pathname;
  const { siteConfig } = await import(pathToFileURL(join(root, "site.config.ts")).href);
  const { problems, skipped } = findPlaceholders({ root, config: siteConfig });
  problems.push(...settingsProblems(root));

  if (skipped.length > 0) {
    console.log(`Skipped ${skipped.length} file(s) of features that are off:`);
    for (const s of skipped) console.log(`  - ${s}`);
  }
  if (problems.length > 0) {
    console.error(`\nLaunch check failed: ${problems.length} unresolved item(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    console.error("\nResolve or remove each item before launch (see README, \"Launch checklist\").\n");
    process.exit(1);
  }
  console.log("Launch check passed: no unresolved placeholders.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
