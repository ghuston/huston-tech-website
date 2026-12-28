// The words sweep (Edit mode build 12, sections 4.2 and 5.3): every marked thing and every section of the sample page is tapped in the
// demo, on a phone, and so are the screens behind them. Every title and every button an owner reads is a word of the short list
// (OWNER_WORDS) or one of the editor's own, below; a block's title or a field's label from a definition never shows; no button wraps.
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { siteConfig } from "../../../site.config";
import { registry } from "../../../src/blocks/definitions";
import { JOBS } from "../../../src/edit-mode/jobs";
import { headline, openAsk, ownerSession, pageFiles, sheet, SITE, webkitHeaders } from "../edit-sheet-support";
import { demoReady, openSample } from "./driver";
import { OURS, PICKER, PEOPLE, close, labelsOf, look, problems, read, type Surface } from "./words-sweep-shared";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone only");
});

test("every marked thing on the sample page reads in plain words, with no button on two lines", async ({ page, browserName }) => {
  test.setTimeout(240_000);
  await openSample(page, browserName);
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  const things = page.locator("[data-hl-f][data-hl-editable]");
  const found: string[] = [];
  let tapped = 0;
  for (let i = 0; i < (await things.count()); i++) {
    const thing = things.nth(i);
    if (!(await thing.isVisible())) continue;
    const where = await thing.evaluate((node) => `${node.closest("[data-block]")?.getAttribute("data-block") ?? "frame"} ${node.getAttribute("data-hl-f")}`);
    await thing.tap();
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    found.push(...problems(where, await look(page)));
    tapped += 1;
    await close(page);
  }
  expect(tapped).toBeGreaterThan(40);
  expect(found).toEqual([]);
});

test("a menu link's sheet and its one box read in plain words", async ({ page, browserName }) => {
  await openSample(page, browserName);
  await page.locator("footer nav a").first().tap();
  // A site whose menu is code (fixedMenu) has no menu boxes: its menu link opens the plain Link sheet.
  await expect(sheet(page, SITE.fixedMenu ? "Link" : /^Menu link: /)).toBeVisible();
  const found = problems("menu link", await look(page));
  if (!SITE.fixedMenu) {
    await sheet(page).getByRole("button", { name: "Change its name in the menu" }).tap();
    await expect(sheet(page, "Name in the menu")).toBeVisible();
    found.push(...problems("menu link", await look(page)));
  }
  expect(found).toEqual([]);
});

test("every section's sheet, its Ask, its More and the screens there never show a design's name", async ({ page, browserName }) => {
  test.setTimeout(240_000);
  await openSample(page, browserName);
  const sections = page.locator("main [data-hl-b]");
  const total = await sections.count();
  expect(total).toBeGreaterThan(8);
  const found: string[] = [];
  const see = async (where: string): Promise<void> => { found.push(...problems(where, await look(page))); };
  const press = (name: string): Promise<void> => page.locator("dialog[open]").getByRole("button", { name, exact: true }).tap();
  for (let i = 0; i < total; i++) {
    const wrap = sections.nth(i);
    const type = (await wrap.getAttribute("data-block")) ?? String(i);
    await wrap.tap({ position: { x: 3, y: 6 } });
    await expect(sheet(page, "This part of the page")).toBeVisible();
    await see(type);
    const sub = (await read(page))!.sub;
    if (sub !== "") expect(sub, type).toMatch(/^\u201c.+\u201d$/);
    await press("Ask");
    // The demo's sample asks are sentences, not names: only the title, the chip and our own names are looked at.
    const ask = (await look(page))!;
    found.push(...problems(type, { ...ask, buttons: [], wrapped: ask.wrapped }));
    await press("Back");
    await press("More");
    await see(type);
    for (const tile of ["How this part looks", "New"]) {
      await press(tile);
      await see(`${type}, More`);
      if (tile === "New" && i === 1) {
        await press("Section");
        await expect(sheet(page, PICKER)).toBeVisible();
        await press("Back");
        await expect(sheet(page, "More")).toBeVisible();
        continue;
      }
      await press("Back");
    }
    await close(page);
  }
  expect(found).toEqual([]);
});

test("a section that is moved, hidden and removed keeps its own words in the rows, the bars and Undo", async ({ page, browserName }) => {
  await openSample(page, browserName);
  const bar = page.getByRole("region", { name: "Edit mode demo" });
  const wrap = page.locator('main [data-block="highlights"]');
  for (const [name, row] of [["Move down", /^Moved this part of the page: \u201c.+\u201d$/], ["Hide", /^Hid this part of the page: \u201c.+\u201d$/]] as const) {
    await wrap.tap({ position: { x: 3, y: 6 } });
    await sheet(page, "This part of the page").getByRole("button", { name, exact: true }).tap();
    if (await page.locator("dialog[open]").count()) await close(page);
    await bar.getByRole("button", { name: /^\d+ changes?$/ }).tap();
    await expect(sheet(page, "Your changes").getByText(row)).toBeVisible();
    await close(page);
    const read1 = await page.evaluate(() => [...document.querySelectorAll("[data-hl-strip]")].map((n) => n.shadowRoot?.textContent ?? "").join("|"));
    for (const title of ["Highlights", "Hero"]) expect(read1).not.toContain(title);
    await expect(bar.getByRole("button", { name: /^Undo: .*this part of the page/ })).toBeVisible();
  }
});

const QUICK = "What do you want to do?";
const jobWords = new Set(JOBS.map((job) => job.words));
/** Quick changes, by the rules of every other screen. A job is said in full, so a long one may take two lines; nothing else may. */
const quickProblems = (where: string, s: Surface | null): string[] =>
  problems(where, s && { ...s, buttons: s.buttons.filter((name) => !jobWords.has(name)), wrapped: s.wrapped.filter((name) => !jobWords.has(name.replace(/ \(at 320\)$/, ""))) });

/** Opens Quick changes from the bar, all of it. */
async function openQuick(page: Page): Promise<void> {
  await page.getByRole("region", { name: /^Edit mode/ }).getByRole("button", { name: "Quick changes", exact: true }).tap();
  await expect(sheet(page, QUICK)).toBeVisible();
  const more = sheet(page, QUICK).getByRole("button", { name: "More things you can do" });
  if (await more.count()) await more.tap();
}
/** Types into the ask line of the open sheet and presses Ask AI. */
async function say(page: Page, words: string): Promise<void> {
  await page.locator("dialog[open] #hl-line-box").fill(words);
  await page.locator("dialog[open]").getByRole("button", { name: "Ask AI", exact: true }).tap();
}

// Loaded by a variable path, so the site's type check does not read the Worker's file (as in try-it.spec.ts).
const EDITOR_JS_PATH = "../../../worker/editor/edit-mode/try-it/editor-js";
/** The demo with its own ask box on: the site's build has it off, so its script is made here and the AI's answers are given. */
async function openLiveDemo(page: Page, browserName: string, answer: Record<string, unknown>): Promise<void> {
  const { tryItEditorJs } = (await import(EDITOR_JS_PATH)) as { tryItEditorJs(opts: { colors: Record<string, string>; photoBytes: number; ai: boolean; turnstileSiteKey: string | null }): string };
  const script = tryItEditorJs({ colors: siteConfig.editor.pageColors, photoBytes: 20_000_000, ai: true, turnstileSiteKey: "1x00000000000000000000AA" });
  await page.route("**/_try-it/editor.js", (route) => route.fulfill({ status: 200, contentType: "application/javascript", body: script }));
  await page.route("https://challenges.cloudflare.com/**", (route) => route.fulfill({ status: 200, contentType: "text/javascript", body: `(() => { let o = null; window.turnstile = { render(el, given) { o = given; setTimeout(() => o.callback("test-token"), 0); return "w1"; }, reset() { setTimeout(() => o.callback("test-token"), 0); }, remove() {} }; })();` }));
  const status = { visitorLeft: 3, siteLeft: true };
  await page.route("**/api/try-it/ask", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(route.request().method() === "POST" ? { ok: true, status, ...answer } : { ok: true, ...status, visitorAsks: 5, maxAskChars: 500 }) }));
  await webkitHeaders(page, browserName);
  const heard = page.waitForResponse("**/api/try-it/ask");
  await page.goto("/?try-it");
  await demoReady(page);
  await heard;
}

/** Every door into Quick changes: the owner's editor and the demo, each with the ask box off and on. */
const DOORS: readonly { name: string; asks: boolean; open: (page: Page, context: BrowserContext, browserName: string) => Promise<void> }[] = [
  { name: "the demo, ask box off", asks: false, open: (page, _context, browserName) => openSample(page, browserName) },
  { name: "the demo, ask box on", asks: true, open: (page, _context, browserName) => openLiveDemo(page, browserName, { outcome: "cannot", reason: "That needs a new kind of section." }) },
  { name: "the owner's editor, ask box off", asks: false, open: (page, context, browserName) => openOwner(page, context, browserName, {}) },
  { name: "the owner's editor, ask box on", asks: true, open: (page, context, browserName) => openOwner(page, context, browserName, { ai: {} }) },
];
async function openOwner(page: Page, context: BrowserContext, browserName: string, options: { ai?: Record<string, never> }): Promise<void> {
  await ownerSession(page, context, browserName, pageFiles(), options);
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Edit mode" }).getByText("No changes yet")).toBeVisible();
}

for (const door of DOORS) {
  test(`Quick changes: plain words, one way to a person, and a line under it and under Ask AI, before and after asking: ${door.name}`, async ({ page, context, browserName }) => {
    test.slow();
    await door.open(page, context, browserName);
    await openQuick(page);
    const found = quickProblems("Quick changes", await look(page));
    const opened = (await read(page))!;
    expect(opened.buttons).toContain("Ask AI");
    expect(opened.buttons).toContain(PEOPLE);
    // Nothing typed, then something a tap cannot do: whatever the line says, the rules hold.
    await say(page, "");
    found.push(...quickProblems("Quick changes, nothing typed", await look(page)));
    await say(page, "add a section about our team");
    if (door.asks) {
      const person = page.locator("dialog[open]").getByRole("button", { name: PEOPLE, exact: true });
      await expect(person).toHaveCount(1);
      found.push(...problems("the answer", await look(page)));
      // The line speaks again, with the way to a person still there.
      await say(page, "");
      found.push(...problems("the answer, nothing typed", await look(page)));
      await person.tap();
      await expect(sheet(page, PEOPLE)).toBeVisible();
      found.push(...problems("the request", await look(page)));
    } else {
      await expect(page.locator("dialog[open] #hl-line-status")).not.toBeEmpty();
      const now = (await look(page))!;
      found.push(...quickProblems("Quick changes, asked", now));
      expect(now.buttons).toContain(PEOPLE);
      // The one that is there takes along what was typed.
      await page.locator("dialog[open]").getByRole("button", { name: PEOPLE, exact: true }).tap();
      await expect(sheet(page, PEOPLE).getByLabel("What do you need? Say it in your own words.")).toHaveValue("add a section about our team");
      found.push(...problems("the request", await look(page)));
      await sheet(page, PEOPLE).getByRole("button", { name: "Back", exact: true }).tap();
      await expect(sheet(page, QUICK)).toBeVisible();
      found.push(...quickProblems("Quick changes, back again", await look(page)));
    }
    expect(found).toEqual([]);
  });
}

test("the Ask screen, before and after asking, has at most one way to a person, with both lines", async ({ page, context, browserName }) => {
  test.slow();
  await openOwner(page, context, browserName, {});
  await openAsk(page, headline(page), true);
  const see = async (where: string): Promise<string[]> => problems(where, await look(page));
  const found = await see("Ask");
  await say(page, "add a section about our team");
  await expect(page.locator("dialog[open]").getByRole("button", { name: PEOPLE, exact: true })).toHaveCount(1);
  found.push(...(await see("Ask, asked")));
  await say(page, "");
  found.push(...(await see("Ask, nothing typed")));
  expect(found).toEqual([]);
});

test("a \"can't\" in the demo never says a request goes to Grant or that he replies", async ({ page, browserName }) => {
  await openLiveDemo(page, browserName, { outcome: "cannot", reason: "That needs a new kind of section." });
  await openQuick(page);
  expect((await read(page))!.texts.join("\n")).not.toMatch(/Grant|replies/);
  await say(page, "add a pricing calculator");
  await expect(page.locator("dialog[open]").getByText("That needs a new kind of section.")).toBeVisible();
  const { texts } = (await read(page))!;
  expect(texts).toContain("On your own site, this sends your request to Huston Logic.");
  expect(texts.join("\n")).not.toMatch(/Grant|replies/);
});

test("the sweep sees what it is for: a design's name, a field's label, an unknown button and a wrapped one", () => {
  const screen = (more: Partial<Surface>): Surface => ({ title: "Photo", sub: "", buttons: ["Choose a photo"], wrapped: [], texts: ["Photo", "Choose a photo"], ...more });
  expect(problems("x", screen({}))).toEqual([]);
  expect(problems("x", null)).toHaveLength(1);
  expect(problems("x", screen({ title: "Hero" }))).toHaveLength(1);
  expect(problems("x", screen({ buttons: ["Do a thing"] }))).toHaveLength(1);
  expect(problems("x", screen({ wrapped: ["Choose what shows"] }))).toHaveLength(1);
  expect(problems("x", screen({ buttons: ["Send to a person", "Send to a person"] }))).toHaveLength(1);
  expect(problems("x", screen({ buttons: ["Ask AI", "Send to a person"] }))).toHaveLength(2);
  expect(problems("x", screen({ buttons: ["Ask AI", "Send to a person"], texts: ["The AI changes your draft. Nothing is live until you publish.", "Goes to Grant at Huston Logic. He replies by email within two business days."] }))).toEqual([]);
  expect(problems("x", screen({ title: PEOPLE, buttons: [PEOPLE], texts: ["On your own site, this sends your request to Huston Logic."] }))).toEqual([]);
  expect(problems("x", screen({ title: PEOPLE, buttons: [PEOPLE] }))).toHaveLength(1);
  expect(problems("x", screen({ title: PEOPLE, buttons: [PEOPLE], texts: ["On your own site, this sends your request to Huston Logic.", "On your own site, this sends your request to Huston Logic."] }))).toHaveLength(1);
  for (const text of ["Hero", "Headline, in Hero", "Removed: Highlights", "After: Questions and answers", labelsOf(registry.find((def) => def.type === "photo-text")!.fields).find((label) => OURS.includes(label))!]) expect(problems("x", screen({ texts: [text] })), text).not.toEqual([]);
});
