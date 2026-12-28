// This site's own call budget run: the same counting World as call-budget.test.ts, but on hustonlogic.com's own files (every
// path of the repo, with the real text of src/forms and docs, and the content of the site's snapshot, tests/site-snapshot/), so the
// count is for this site's pages, items and forms, not only the template's 40-page fixture, and nothing an owner publishes can change
// it (docs/PROCESS.md rule 21). It drives the routes an owner meets on a normal edit of the Home page.
// CALL_TABLE=1 prints the table.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { registry } from "../../src/blocks/definitions.ts";
import { editableFields, valueAt } from "../../src/edit-mode/fields.ts";
import { REGISTRY_PATH, registrySource } from "../../src/forms/registry.ts";
import { isOwnerWritable } from "../../src/settings/owner-writable.ts";
import { BUDGET, countOf, World, type Settled } from "./call-budget-support.ts";
import { FakeGitHub } from "./fake-github.ts";
import { readSite, validateSet } from "./site-reader.ts";

const TEXT = /^(src\/content\/|src\/forms\/|docs\/[^/]+\.md$)/;

const SNAPSHOT = "tests/site-snapshot/";

/** Every file of the repo, as GitHub would list it, with the snapshot's content in place of the content; the files the editor reads keep their real text. */
function realSiteFiles(): Record<string, string> {
  const files: Record<string, string> = {};
  // A file deleted but not committed is still on git's list.
  const paths = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter((path) => path !== "" && existsSync(path));
  for (const path of paths) {
    if (path.startsWith(SNAPSHOT)) files[path.slice(SNAPSHOT.length)] = readFileSync(path, "utf8");
    else if (!(path.startsWith("src/content/") && isOwnerWritable(path))) files[path] ??= TEXT.test(path) ? readFileSync(path, "utf8") : "bytes";
  }
  const forms = Object.keys(files).flatMap((path) => /^src\/content\/forms\/([^/]+)\.json$/.exec(path)?.[1] ?? []);
  return { ...files, [REGISTRY_PATH]: registrySource(forms) };
}

const PAGE = "/";

/**
 * The first plain words on the snapshot's Home page that Edit mode may change, found at run time (never a fixed block number), so a
 * new snapshot cannot make this test fail. Its new words differ from what is there and fit the field's limit.
 */
function homeField(): { pointer: string; value: string } {
  const home = JSON.parse(realSiteFiles()["src/content/pages/home.json"]) as { blocks: { type: string; content?: unknown }[] };
  for (const [index, block] of home.blocks.entries()) {
    const definition = registry.find((entry) => entry.type === block.type);
    if (!definition) continue;
    for (const field of editableFields(definition.fields, block.content)) {
      if (field.kind !== "text" || field.label.includes("button text") || (field.max ?? 0) < 20) continue;
      const current = valueAt(block.content, field.pointer);
      return { pointer: `/blocks/${index}/content${field.pointer}`, value: current === "A short new line" ? "Another short line" : "A short new line" };
    }
  }
  throw new Error("Home has no plain words Edit mode can change");
}
const { pointer: POINTER, value: VALUE } = homeField();

/** A heading font the snapshot does not have, so choosing it is a change. */
const OTHER_FONT = (JSON.parse(realSiteFiles()["src/content/brand.json"]) as { fonts: { display: string } }).fonts.display === "manrope" ? "sora" : "manrope";

const mcpOk = (answer: Settled): boolean => answer.status === 200 && !(answer.body as { isError: boolean }).isError;
const jsonOk = (answer: Settled): boolean => answer.status === 200 && (answer.body as { ok?: boolean }).ok === true;
const httpOk = (answer: Settled): boolean => answer.status === 200;

const draft = (w: World) => w.owner("POST", "/owner/edit/draft", { page: PAGE, pointer: POINTER, value: VALUE });
const withDraft = async (w: World) => void (await w.quietly(() => draft(w)));
const proposal = async (w: World): Promise<string> => {
  await withDraft(w);
  const answer = await w.quietly(() => w.owner("POST", "/owner/edit/review", {}));
  return String((answer.body as Record<string, unknown>).proposal);
};
const proposeVia = async (w: World): Promise<string> => {
  const made = await w.quietly(() => w.mcp("propose_change", { summary: "New words for the about heading", operations: [{ op: "set", page: PAGE, pointer: POINTER, value: VALUE }] }));
  if (!mcpOk(made)) throw new Error(`prep: propose failed: ${(made.body as { text: string }).text}`);
  return /Proposal ([a-z0-9]{8}|p\d+)/.exec((made.body as { text: string }).text)?.[1] ?? "";
};
const merged = async (w: World): Promise<void> => {
  await w.quietly(async () => w.owner("POST", "/owner/edit/publish", { proposal: await proposal(w) }));
  const number = w.github.pulls[w.github.pulls.length - 1]?.number ?? 0;
  w.github.merge(number);
  w.assets.commit = w.github.pulls.find((pull) => pull.number === number)?.mergeCommitSha ?? null;
};
const ask = (w: World, words: string) => w.owner("POST", "/owner/edit/ask", { page: PAGE, block: null, ask: words });

interface SiteScenario {
  name: string;
  prep?: (w: World) => Promise<unknown>;
  run: (w: World, prepared: unknown) => Promise<Settled>;
  ok: (answer: Settled) => boolean;
}

const scenarios: SiteScenario[] = [
  { name: "mcp get_site", run: (w) => w.mcp("get_site"), ok: mcpOk },
  { name: "mcp get_page", run: (w) => w.mcp("get_page", { path: PAGE }), ok: mcpOk },
  { name: "mcp propose_change", run: (w) => w.mcp("propose_change", { summary: "New words for the about heading", operations: [{ op: "set", page: PAGE, pointer: POINTER, value: VALUE }] }), ok: mcpOk },
  { name: "mcp publish_change", prep: proposeVia, run: (w, id) => w.mcp("publish_change", { proposal_id: id, owner_confirmation: "Yes, publish it." }), ok: mcpOk },
  { name: "GET /owner", run: (w) => w.owner("GET", "/owner"), ok: httpOk },
  { name: "GET /owner/edit/state", prep: withDraft, run: (w) => w.owner("GET", `/owner/edit/state?path=${PAGE}`), ok: jsonOk },
  { name: "POST /owner/edit/draft", run: (w) => draft(w), ok: jsonOk },
  { name: "POST /owner/edit/review", prep: withDraft, run: (w) => w.owner("POST", "/owner/edit/review", {}), ok: jsonOk },
  {
    name: "POST /owner/edit/review (brand change, with its preview)",
    prep: (w) => w.quietly(() => w.owner("POST", "/owner/edit/draft", { page: "settings:brand", pointer: "/fonts/display", value: OTHER_FONT })),
    run: (w) => w.owner("POST", "/owner/edit/review", {}),
    ok: (a) => jsonOk(a) && typeof (a.body as { preview?: { link?: unknown } }).preview?.link === "string",
  },
  { name: "POST /owner/edit/publish", prep: proposal, run: (w, id) => w.owner("POST", "/owner/edit/publish", { proposal: id }), ok: jsonOk },
  { name: "POST /owner/edit/undo", prep: merged, run: (w) => w.owner("POST", "/owner/edit/undo", {}), ok: jsonOk },
  { name: "POST /owner/edit/ask", run: (w) => ask(w, "Please change the headline."), ok: jsonOk },
  { name: "POST /owner/edit/ask/build", prep: (w) => w.quietly(() => ask(w, "Make over the home page for me.")), run: (w) => w.owner("POST", "/owner/edit/ask/build", {}), ok: jsonOk },
  { name: "POST /owner/edit/ask/suggest", run: (w) => w.owner("POST", "/owner/edit/ask/suggest", { page: PAGE, pointer: POINTER, style: "shorter" }), ok: jsonOk },
];

test("this site's real files are read whole and pass the editor's own validation", async () => {
  const files = realSiteFiles();
  const snapshot = await readSite(new FakeGitHub(files));
  assert.equal(snapshot.pages.size, countOf(files, "src/content/pages/"));
  assert.equal(snapshot.forms.size, countOf(files, "src/content/forms/"));
  assert.deepEqual(snapshot.settingsErrors, {});
  assert.deepEqual(validateSet(snapshot, snapshot.pages, registry, []), []);
});

test(`on this site's real pages, no measured editor request makes more than ${BUDGET} outgoing calls`, { timeout: 120_000 }, async () => {
  const files = realSiteFiles();
  const rows: { route: string; cold: number; hosts: Record<string, number> }[] = [];
  const log = console.log;
  console.log = () => {};
  try {
    for (const scenario of scenarios) {
      const world = new World({ files });
      const prepared = scenario.prep ? await scenario.prep(world) : undefined;
      await world.cold();
      const answer = await scenario.run(world, prepared);
      assert.deepEqual(world.problems, [], `${scenario.name} made a call the fake internet does not serve`);
      assert.ok(scenario.ok(answer), `${scenario.name} did not do what it was meant to measure: ${answer.status} ${JSON.stringify(answer.body).slice(0, 300)}`);
      rows.push({ route: scenario.name, cold: world.counter.externalTotal, hosts: world.counter.byHost() });
    }
  } finally {
    console.log = log;
  }
  if (process.env.CALL_TABLE === "1") {
    console.log(`\nThis site: ${countOf(files, "src/content/pages/")} pages, ${countOf(files, "src/content/collections/")} items, ${countOf(files, "src/content/forms/")} forms, ${Object.keys(files).length} files in the tree.`);
    console.log("| Route | Outgoing calls (cold) | By host |\n|---|---|---|");
    for (const row of rows) console.log(`| ${row.route} | ${row.cold} | ${Object.entries(row.hosts).map(([host, n]) => `${host} ${n}`).join(", ")} |`);
  }
  const over = rows.filter((row) => row.cold > BUDGET);
  assert.equal(over.length, 0, over.map((row) => `${row.route}: ${row.cold} (budget ${BUDGET})`).join("\n"));
});
