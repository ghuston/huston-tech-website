// The words sweep on this site's own pages: in the demo, on a phone, the first forty marked things and every section of
// each live page read in the same plain words as the sample page (words-sweep.spec.ts). Sample sites are not swept here.
// A field that repeats down a list is tapped twice, not once an item: every item opens the same screen.
import { expect, test } from "@playwright/test";
import { pageRoutes } from "../../../src/lib/routes";
import { sheet, webkitHeaders } from "../edit-sheet-support";
import { demoReady } from "./driver";
import { close, look, problems, read } from "./words-sweep-shared";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, contextOptions: { reducedMotion: "reduce" } });

const THINGS = 40;

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone only");
});

for (const path of pageRoutes) {
  test(`${path}: its things and its sections read in plain words`, async ({ page, browserName }) => {
    await webkitHeaders(page, browserName);
    await page.goto(`${path}?try-it`);
    await demoReady(page);
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    const found: string[] = [];
    const narrowed = new Set<string>();
    const see = async (where: string): Promise<void> => { found.push(...problems(where, await look(page, narrowed))); };
    const kinds = new Map<string, number>();

    const things = page.locator("main [data-hl-f][data-hl-editable]");
    let tapped = 0;
    for (let i = 0; i < (await things.count()) && tapped < THINGS; i++) {
      const thing = things.nth(i);
      if (!(await thing.isVisible())) continue;
      const where = await thing.evaluate((node) => `${node.closest("[data-block]")?.getAttribute("data-block") ?? "frame"} ${node.getAttribute("data-hl-f")}`);
      const kind = where.replace(/\d+/g, "#");
      kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
      if (kinds.get(kind)! > 2) continue;
      // The last line of words that wrap: the first may be a word or two at the end of a line, under the item's three dots.
      const last = await thing.evaluate((node) => {
        const lines = Array.from(node.getClientRects()).filter((r) => r.width > 0);
        const box = node.getBoundingClientRect();
        const line = lines[lines.length - 1];
        return lines.length < 2 ? null : { x: line.x - box.x + line.width / 2, y: line.y - box.y + line.height / 2 };
      });
      await thing.tap(last ? { position: last } : {});
      await expect(page.locator("dialog[open]"), where).toHaveCount(1);
      await see(where);
      tapped += 1;
      await close(page);
    }
    expect(tapped).toBeGreaterThan(0);

    const sections = page.locator("main [data-hl-b]:not([data-hl-gone])");
    const total = await sections.count();
    expect(total).toBeGreaterThan(0);
    for (let i = 0; i < total; i++) {
      const wrap = sections.nth(i);
      const type = (await wrap.getAttribute("data-block")) ?? String(i);
      // A wrapper with `display: contents` (a section that sticks or sits flush) has no box of its own: its child is tapped.
      const flat = await wrap.evaluate((node) => getComputedStyle(node).display === "contents");
      await (flat ? wrap.locator(":scope > *").first() : wrap).tap({ position: { x: 3, y: 6 } });
      await expect(sheet(page, "This part of the page"), type).toBeVisible();
      await see(type);
      const sub = (await read(page))!.sub;
      if (sub !== "") expect(sub, type).toMatch(/^\u201c.+\u201d$/);
      await page.locator("dialog[open]").getByRole("button", { name: "More", exact: true }).tap();
      await see(`${type}, More`);
      await close(page);
    }
    expect(found).toEqual([]);
  });
}

test("the home page is Home in the list of pages, not the menu's invitation", async ({ page, browserName }) => {
  await webkitHeaders(page, browserName);
  await page.goto("/about?try-it");
  await demoReady(page);
  await page.locator("main [data-hl-b]").first().tap({ position: { x: 3, y: 6 } });
  const press = (name: string): Promise<void> => page.locator("dialog[open]").getByRole("button", { name, exact: true }).tap();
  await press("More");
  await press("Switch page");
  await expect(sheet(page, "Switch page")).toBeVisible();
  const names = await sheet(page, "Switch page").getByRole("button").allInnerTexts();
  expect(names.some((name) => /^Home\b/.test(name.trim()))).toBe(true);
  expect(names.join("|")).not.toContain("Say hello");
});
