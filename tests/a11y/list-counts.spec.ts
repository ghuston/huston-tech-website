// This site's lists look finished at every number of items an owner can reach: nothing runs off the page, nothing overlaps and no
// row is left part empty (an odd card alone at half width, two of three columns filled). The items on the /blocks showcase and the
// sample pages are added and taken out in the browser, as Edit mode draws them: the layout is all CSS, so it follows.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const WIDTHS = [390, 768, 1440];

type List = {
  name: string;
  /** The list on its page. */
  in: string;
  counts: readonly number[];
  /** Widths where the items scroll sideways in a labelled region instead of wrapping. */
  scrolls?: (width: number) => boolean;
  /** Items the list holds besides the ones counted (the title block's "Prepared by" cell). */
  besides?: number;
};

// Lists are found by what they hold, never by how they are styled: the section (by its type), then the list element.
const showcase = (type: string, list: string, nth = 0) => `[data-block="${type}"] >> nth=${nth} >> ${list} >> nth=0`;
const sample = (type: string, list: string) => `[data-block="${type}"] ${list}`;
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const PAGES: Record<string, readonly List[]> = {
  "/blocks": [
    { name: "portraits", in: showcase("home-about", "ul"), counts: [1, 2] },
    { name: "portraits, three or four", in: showcase("home-about", "ul", 1), counts: [3, 4] },
    { name: "doors", in: showcase("home-doors", "section > div:has(h2)"), counts: range(1, 4) },
    { name: "teasers", in: showcase("home-proof", "section > div > div:last-child"), counts: range(1, 4) },
    { name: "past work cards", in: showcase("past-work-cards", "section > div > div:has(h3)"), counts: range(1, 4) },
    { name: "samples", in: showcase("home-samples", "ul"), counts: range(2, 8) },
    { name: "points", in: showcase("home-why", "ul:has(> li > b)"), counts: range(1, 3) },
    { name: "columns", in: showcase("service-groups", "section > div > div:has(h3)"), counts: range(1, 3) },
  ],
  "/demos/fitness": [
    { name: "facts", in: sample("fitness-hero", "ul"), counts: [2, 3] },
    { name: "steps", in: sample("fitness-steps", "ol"), counts: range(2, 6) },
    { name: "plans", in: sample("fitness-prices", "ul"), counts: range(1, 6) },
    { name: "coaches", in: sample("fitness-coaches", "ul"), counts: range(1, 6) },
    { name: "photos", in: sample("fitness-room", "div:has(> figure)"), counts: range(3, 6) },
  ],
  "/demos/engineering": [{ name: "title block", in: sample("engineering-hero", "dl"), counts: range(2, 6), besides: 1 }],
  // A longer rail ends where its tickets do, as a rail does.
  "/demos/bakery": [{ name: "tickets", in: sample("bakery-bake", "ol"), counts: [3, 4, 8], scrolls: (width) => width < 800 }],
  "/demos/workshops": [
    { name: "classes", in: sample("workshops-classes", "ul:has(h3)"), counts: range(2, 6) },
    { name: "steps", in: sample("workshops-steps", "ol"), counts: range(3, 5) },
  ],
};

async function setCount(list: Locator, count: number): Promise<void> {
  await list.evaluate((el, wanted) => {
    while (el.children.length > wanted) el.lastElementChild!.remove();
    while (el.children.length < wanted) el.append(el.lastElementChild!.cloneNode(true));
  }, count);
}

/** What is wrong with the way the list's items sit, as sentences; none when it looks finished. */
const faults = (list: Locator) =>
  list.evaluate((el) => {
    const style = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const left = box.left + parseFloat(style.paddingLeft);
    const right = box.right - parseFloat(style.paddingRight);
    const items = [...el.children].map((child) => child.getBoundingClientRect());
    const out: string[] = [];
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push("the page scrolls sideways");
    items.forEach((a, i) => {
      items.slice(i + 1).forEach((b, j) => {
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`items ${i + 1} and ${i + j + 2} overlap`);
      });
    });
    // A row is the items that share some height: one set a little lower than its neighbour is still beside it.
    const rows: DOMRect[][] = [];
    for (const item of items) {
      const row = rows.find((r) => r.some((other) => Math.min(item.bottom, other.bottom) - Math.max(item.top, other.top) > item.height / 2));
      if (row) row.push(item);
      else rows.push([item]);
    }
    rows.forEach((row, i) => {
      const from = Math.min(...row.map((r) => r.left));
      const to = Math.max(...row.map((r) => r.right));
      if (Math.abs(from - left) > 2 || Math.abs(to - right) > 2) out.push(`row ${i + 1} of ${rows.length} fills ${Math.round(to - from)} of ${Math.round(right - left)} pixels`);
    });
    return out;
  });

/** The portraits' one look: every second one sits lower than the one before it, and each column is spaced the same. */
const unstaggered = (list: Locator) =>
  list.evaluate((el) => {
    // The photos, not their cells: a cell stretches to its row.
    const items = [...el.querySelectorAll("img")].map((img) => img.getBoundingClientRect());
    const out: string[] = [];
    items.forEach((item, i) => {
      if (i % 2 === 1 && item.top - items[i - 1]!.top < 8) out.push(`item ${i + 1} is not lower than item ${i}`);
    });
    const gaps = items.flatMap((item) => {
      const under = items.find((other) => other.top > item.bottom - 1 && Math.abs(other.left - item.left) < 2);
      return under ? [Math.round(under.top - item.bottom)] : [];
    });
    if (new Set(gaps).size > 1) out.push(`the gaps in the columns differ: ${gaps.join(" and ")}`);
    return out;
  });

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the widths are set here");
});

for (const [route, lists] of Object.entries(PAGES)) {
  test(`${route}: every list looks finished at every count`, async ({ page }) => {
    const found: string[] = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, route);
      for (const { name, in: selector, counts, scrolls, besides = 0 } of lists) {
        if (scrolls?.(width)) continue;
        const list = page.locator(selector);
        for (const count of counts) {
          await setCount(list, count + besides);
          found.push(...(await faults(list)).map((fault) => `${width} wide, ${count} ${name}: ${fault}`));
          if (name.startsWith("portraits") && count > 1) found.push(...(await unstaggered(list)).map((fault) => `${width} wide, ${count} ${name}: ${fault}`));
        }
      }
    }
    expect(found).toEqual([]);
  });
}

async function open(page: Page, route: string): Promise<void> {
  await page.goto(route);
  await page.evaluate(() => document.fonts.ready);
}

test("three or four portraits pass axe", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await open(page, "/blocks");
  const results = await new AxeBuilder({ page }).include('[data-block="home-about"]:has(li:nth-child(3))').analyze();
  expect(results.violations).toEqual([]);
});
