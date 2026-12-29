// Ask for anything on this site's own pages, read from the snapshot (tests/site-snapshot/), with prepared answers and no model. Every
// section, heading and post is found in what is read, so the words may change; what is held is that an ask can reach them.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { test } from "node:test";
import type { AskAnswer } from "./edit-mode/ask/contract.ts";
import { RIG_SITE, accessToken, callOf, makeOwnerRig, noteHeld, pageOf, tagOf, toolsReply, withHeld, type OwnerRig } from "./edit-mode-rig.ts";
import { handleOwner } from "./owner-routes.ts";

const SNAPSHOT = "tests/site-snapshot";
const walk = (folder: string): string[] => readdirSync(folder).flatMap((name) => (statSync(`${folder}/${name}`).isDirectory() ? walk(`${folder}/${name}`) : [`${folder}/${name}`]));

/** The snapshot's content as the editor's repository holds it, and the pictures it names (their bytes are never read). */
const FILES: Record<string, string> = {
  ...(existsSync("public/images") ? Object.fromEntries(walk("public/images").map((path) => [path, "image-bytes"])) : {}),
  ...Object.fromEntries(walk(`${SNAPSHOT}/src/content`).map((path) => [path.slice(SNAPSHOT.length + 1), readFileSync(path, "utf8")])),
};

interface Section { type: string; content: Record<string, unknown> }
interface PageFile { path: string; status: string; demo?: unknown; blocks: Section[] }
const PAGES = Object.entries(FILES).filter(([path]) => path.startsWith("src/content/pages/")).map(([, text]) => JSON.parse(text) as PageFile).filter((page) => page.status === "live");
const HOME = PAGES.find((page) => page.path === "/") as PageFile;
const SAMPLES = PAGES.filter((page) => page.demo !== undefined);
const numberOf = (type: string): number => HOME.blocks.findIndex((block) => block.type === type) + 1;

const rigOf = () => makeOwnerRig(FILES, { ai: {}, strictKv: true, bare: true, site: { tryIt: true } });

async function post(rig: OwnerRig, path: string, body: unknown): Promise<AskAnswer> {
  rig.t.kv.resetRequest();
  const headers = { "Cf-Access-Jwt-Assertion": await accessToken(), origin: RIG_SITE, "content-type": "application/json" };
  const response = await handleOwner(new Request(`${RIG_SITE}${path}`, { method: "POST", headers, body: JSON.stringify(withHeld(rig, path, body)) }), rig.ctx);
  return noteHeld(rig, (await response.json()) as AskAnswer);
}
const ask = (rig: OwnerRig, words: string, page = "/") => post(rig, "/owner/edit/ask", { page, block: null, ask: words });
const doIt = (rig: OwnerRig, body: unknown = {}) => post(rig, "/owner/edit/ask/do", body);
const draftOf = async (rig: OwnerRig): Promise<string> => {
  rig.t.kv.resetRequest();
  const response = await handleOwner(new Request(`${RIG_SITE}/owner/edit/state?path=%2F`, { headers: { "Cf-Access-Jwt-Assertion": await accessToken() } }), rig.ctx);
  return JSON.stringify(((await response.json()) as { draft: unknown }).draft);
};
const sentText = (rig: OwnerRig): string => JSON.stringify(rig.requests[0]);
const toolNames = (rig: OwnerRig): string[] => (rig.requests[0] as { tools: { name: string }[] }).tools.map((tool) => tool.name);

test("closing early and a button to the demo, said at once: the section is named, the time is asked for, and one Do it lands both", async () => {
  const rig = await rigOf();
  const heading = String(HOME.blocks[numberOf("try-showcase") - 1].content.heading);
  const sentence = `We're closing early this Saturday, and add a button under '${heading}' that takes people to the demo.`;
  // What the model would answer: the Saturday with no times (they were not said) and the button. Once the times are said, the same with them.
  const both = (opens: string, closes: string) => (body: unknown) => {
    const { date } = tagOf(body, "today") as { date: string };
    const next = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
    let day = next(date);
    while (new Date(`${day}T00:00:00Z`).getUTCDay() !== 6) day = next(day);
    return toolsReply([callOf.closure({ from: day, to: day, closed: false, opens, closes }), callOf.button({ section: numberOf("try-showcase"), words: "See the demo", goes_to: "demo" })]);
  };
  rig.queue.push(both("", ""), both("10:00", "14:00"));
  const asked = await ask(rig, sentence);
  const named = pageOf(rig.requests[0]).sections[numberOf("try-showcase") - 1];
  assert.equal(named.heading, heading);
  assert.ok(Number(named.more_buttons_that_fit) > 0, "the demo section has room for one more button");
  // This site shows no opening hours, so the times are asked for outright.
  assert.equal(asked.outcome, "question", JSON.stringify(asked));
  assert.match(String(asked.question), /^What time do you open and close on Saturday, /);
  const said = await post(rig, "/owner/edit/ask", { page: "/", block: null, ask: "10 to 2", answering: true, held: asked.held });
  assert.equal(said.outcome, "say-back", JSON.stringify(said));
  const done = await doIt(rig);
  assert.equal(done.outcome, "done", JSON.stringify(done));
  console.log(JSON.stringify([asked.question, said.lines, said.left, done.message, done.credits?.left]));
  const draft = await draftOf(rig);
  assert.match(draft, /settings:notice/);
  assert.match(draft, /See the demo/);
});

test("hide the who we are section: the section about the two of us is offered, and hiding it is said back first", async () => {
  const rig = await rigOf();
  const about = numberOf("home-about");
  rig.queue.push(() => toolsReply([callOf.section({ section: about })]));
  const said = await ask(rig, "hide the who we are section");
  assert.equal(pageOf(rig.requests[0]).sections[about - 1].section, about);
  assert.equal(said.outcome, "say-back", JSON.stringify(said));
  assert.equal((await doIt(rig)).outcome, "done");
  assert.match(await draftOf(rig), /\/hidden/);
});

test("add a button to the demo: it lands on a section that has room, going to the demo", async () => {
  const rig = await rigOf();
  const said = await ask(rig, "add a button to the demo");
  assert.equal(said.ok, true, JSON.stringify(said));
  if (said.outcome === "say-back") assert.equal((await doIt(rig)).outcome, "done");
  assert.match(await draftOf(rig), /See the demo/);
});

test("on the blog, call the first post something else: its title is offered by name and changes", async () => {
  const rig = await rigOf();
  rig.queue.push((body) => {
    const items = tagOf(body, "items") as { kind: string; fields?: { id: string; label: string }[] }[];
    const first = items.find((item) => item.kind === "post" && item.fields !== undefined);
    const title = first?.fields?.find((field) => /title/i.test(field.label));
    assert.ok(title, JSON.stringify(items.slice(0, 2)));
    return toolsReply([callOf.words([title.id, "Read this one first"])]);
  });
  const said = await ask(rig, "call the first post Read this one first", "/blog");
  assert.equal(said.outcome, "done", JSON.stringify(said));
});

test("a customer's review is never offered in its own words", async () => {
  const rig = await rigOf();
  await ask(rig, "make this shorter");
  const quotes = Object.entries(FILES).filter(([path]) => path.startsWith("src/content/collections/testimonials/")).flatMap(([, text]) => { const item = JSON.parse(text) as { quote?: string; quoteLong?: string }; return [item.quote, item.quoteLong]; }).filter((quote): quote is string => typeof quote === "string" && quote.length > 20);
  for (const quote of quotes) assert.ok(!sentText(rig).includes(quote.slice(0, 30)), quote);
});

test("asks on a sample page stay on that sample, and asks elsewhere leave the samples alone", async () => {
  assert.equal(SAMPLES.length, 6);
  const business = JSON.parse(FILES["src/content/business.json"]) as { phone?: string; email?: string };
  for (const sample of SAMPLES) {
    const rig = await rigOf();
    rig.queue.push(() => toolsReply([callOf.left("That needs a person.")]));
    await ask(rig, "make this shorter", sample.path);
    const site = tagOf(rig.requests[0], "site") as { pages: { page: string }[]; details?: unknown };
    assert.deepEqual(site.pages.map((page) => page.page), [sample.path]);
    assert.equal(site.details, undefined);
    assert.deepEqual(tagOf(rig.requests[0], "items"), []);
    for (const word of [business.phone, business.email]) if (word) assert.ok(!sentText(rig).includes(word), `${sample.path} was given ${word}`);
    for (const tool of ["set_closure", "set_announcement", "set_hours", "set_social", "set_menu", "set_style", "add_doc", "doc", "new_page"]) assert.ok(!toolNames(rig).includes(tool), `${sample.path} was offered ${tool}`);
  }
  const rig = await rigOf();
  await ask(rig, "make this shorter");
  const site = tagOf(rig.requests[0], "site") as { pages: { page: string }[] };
  assert.equal(site.pages.some((page) => page.page.startsWith("/demos/")), false);
});

test("what was said on a sample page is no part of an ask about this site, nor the other way round", async () => {
  const rig = await rigOf();
  const sample = SAMPLES[0] as PageFile;
  const left = () => toolsReply([callOf.left("That needs a person.")]);
  rig.queue.push(left, left, left);
  await ask(rig, "a first ask about the whole home page");
  await ask(rig, "a second ask about the made up shop", sample.path);
  await ask(rig, "a third ask about the whole home page");
  const sent = (at: number) => JSON.stringify(rig.requests[at]);
  assert.ok(!sent(1).includes("a first ask about"), "the sample page was told what was said about this site");
  assert.ok(sent(2).includes("a first ask about"), "the conversation about this site goes on");
  assert.ok(!sent(2).includes("made up shop"), "this site was told what was said on a sample page");
});

test("a sample page's own parts: none is added or copied, the header stays above them, and each says so in the owner's words", async () => {
  const rig = await rigOf();
  for (const sample of SAMPLES) {
    const state = (await rig.t.editor.editState({ email: "owner@example.test" }, sample.path)).data;
    const entries = state?.layout?.entries ?? [];
    assert.match(String(entries[1]?.down), /^This part stays at the top of the page\.$/, sample.path);
    assert.match(String(entries.at(-1)?.up), /^This part stays at the end of the page\.$/, sample.path);
    for (const entry of entries) if (entry.dup !== null) assert.equal(entry.dup, "This page takes no second part like this one. Change its words or photos instead.", `${sample.path} ${entry.type}`);
    const added = await rig.t.editor.layoutSave({ email: "owner@example.test" }, { page: sample.path, action: "add", after: entries[1]?.key ?? null, type: "faq" });
    assert.deepEqual((added.data as { problems: string[] }).problems, ["This sample page is made of its own parts, so another can't be added. Change the ones it has instead."], sample.path);
  }
});
