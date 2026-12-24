// The seven jobs every owner does often (tier 1), counted on this site's own Home and on each sample site (docs/demos.md), on a phone, as
// tap-budgets.spec.ts counts every job on the template's sample page. A page without the thing (no price on it, say) is named in WITHOUT, so
// a thing that disappears fails here. With TAP_REPORT set, each number is added to that file.
import { appendFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { siteConfig } from "../../site.config";
import { JOBS } from "../../src/edit-mode/jobs";
import { parsePrice } from "../../src/pristine/price";
import { todayIn } from "../../src/settings/notice";
import { dayAfter, formatDates } from "../../src/settings/special-hours";
import { webkitHeaders } from "./edit-sheet-support";
import { demoReady, samplePhoto, TapDriver } from "./taps/driver";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const PAGES = ["/", "/demos/bakery", "/demos/workshops", "/demos/fitness", "/demos/therapy", "/demos/engineering", "/demos/home-services"];
const TIER_ONE = JOBS.filter((job) => job.tier === 1);

/** What a page does not have, and why. */
const WITHOUT: Record<string, Partial<Record<string, string>>> = {
  "/": { "regular-hours": "Huston Logic shows no opening hours", "change-price": "Home's price is part of a sentence" },
  "/demos/engineering": { "change-price": "an engineering firm quotes in writing" },
};
/** Taps above the budget of 2, each with its reason. A closed day also takes one sentence (tap-budgets.spec.ts). */
const CLOSED_DAY = 3;
/** Home has no announcement up, so there is none to tap: Quick changes, the job, the box, Save. */
const FIRST_ANNOUNCEMENT = 4;

const sheet = (page: Page): Locator => page.getByRole("dialog");
const press = (page: Page, name: string): Locator => sheet(page).getByRole("button", { name, exact: true });
const business = (page: Page, pointer: string): Locator => page.locator(`[data-hl-doc="settings:business"] [data-hl-f="${pointer}"]`);
const noticeText = (page: Page): Locator => page.locator('[data-hl-doc="settings:notice"] [data-hl-f="/text"]');
const inFiveDays = (): string => dayAfter(todayIn(siteConfig.business.timeZone, new Date()), 5);

/** A point of the photo that nothing else covers (a photo behind the headline shows between the words). */
async function openPoint(photo: Locator): Promise<{ x: number; y: number }> {
  await photo.scrollIntoViewIfNeeded();
  const at = await photo.evaluate((el) => {
    const box = el.getBoundingClientRect();
    for (const down of [0.5, 0.3, 0.7, 0.15, 0.05, 0.85, 0.95]) {
      for (const across of [0.5, 0.75, 0.9, 0.25, 0.1]) {
        const [x, y] = [box.width * across, box.height * down];
        const hit = document.elementFromPoint(box.left + x, box.top + y);
        if (hit !== null && (el === hit || el.contains(hit))) return { x, y };
      }
    }
    return null;
  });
  if (at === null) throw new Error("No part of the photo can be tapped: something covers all of it.");
  return at;
}

async function job(d: TapDriver, page: Page, id: string): Promise<void> {
  await d.tap(page.getByRole("region", { name: "Edit mode demo" }).getByRole("button", { name: "Quick changes", exact: true }));
  const words = JOBS.find((entry) => entry.id === id)!.words;
  // The jobs an owner does often are among the first eight, never behind "More things you can do".
  await d.tap(press(page, words));
}

async function words(d: TapDriver, page: Page, thing: Locator, text: string): Promise<void> {
  await d.tap(thing);
  await d.type(text, { replace: true });
  await d.tap(press(page, "Done"));
  await d.expectShown(thing, text);
}

const SCRIPTS: Record<string, (d: TapDriver, page: Page) => Promise<number>> = {
  "closed-day": async (d, page) => {
    const day = inFiveDays();
    await job(d, page, "closed-day");
    await d.setDate(sheet(page).getByLabel("Which day?"), day);
    await d.tap(press(page, "Save"));
    if ((await business(page, "/hours").count()) > 0) await d.expectShown(business(page, "/specialHours").first(), formatDates(day, day));
    else await d.expectDrafted(day);
    return CLOSED_DAY;
  },
  "regular-hours": async (d, page) => {
    await d.tap(business(page, "/hours").first());
    await d.setDate(sheet(page).getByLabel("Friday opens", { exact: true }), "07:45");
    await d.tap(press(page, "Save"));
    await d.expectShown(business(page, "/hours").first(), "7:45");
    return 2;
  },
  announcement: async (d, page) => {
    if ((await noticeText(page).count()) > 0) {
      await words(d, page, noticeText(page), "Gift certificates are in");
      return 2;
    }
    await job(d, page, "announcement");
    await d.tap(sheet(page).getByLabel("Words", { exact: true }));
    await d.type("Gift certificates are in");
    await d.tap(press(page, "Save"));
    await d.expectDrafted("Gift certificates are in");
    return FIRST_ANNOUNCEMENT;
  },
  "fix-words": async (d, page) => {
    await words(d, page, page.locator("h1[data-hl-f], h1 [data-hl-f]").first(), "A headline I typed");
    return 2;
  },
  "swap-photo": async (d, page) => {
    const photo = page.locator("main [data-hl-photo]:visible").first();
    await d.tap(photo, { at: await openPoint(photo) });
    await d.pickFile(press(page, "Choose a photo"), samplePhoto());
    await d.expectPhoto(photo);
    return 2;
  },
  "change-price": async (d, page) => {
    const price = page.locator('main [data-hl-f$="/price"]:visible').first();
    // One dollar more: a change of half or more is asked about first ("Is that right?"), which is a tap of its own.
    const next = String(Math.floor(parsePrice(await price.innerText())?.number ?? 0) + 1);
    await d.tap(price);
    await d.type(next, { replace: true });
    await d.tap(press(page, "Done"));
    await d.expectShown(price, next);
    return 2;
  },
  // The phone number, or the email on a page that shows no phone number. In the footer or the header it shows on every page, so it opens
  // its own screen, with Save; in a section of the page it is typed in place, with Done.
  "contact-details": async (d, page) => {
    const [thing, text] = (await business(page, "/phone").count()) > 0 ? [business(page, "/phone").last(), "(555) 555-0199"] : [business(page, "/email").last(), "new@example.com"];
    await d.tap(thing);
    await d.type(text, { replace: true });
    await d.tap(sheet(page).getByRole("button", { name: /^(Done|Save)$/ }));
    await d.expectShown(thing, text);
    return 2;
  },
};

for (const path of PAGES) {
  for (const { id, budget } of TIER_ONE) {
    test(`${path}: ${id} takes no more taps than its budget`, async ({ page, browserName }, testInfo) => {
      test.skip(testInfo.project.name !== "mobile", "The numbers are a phone's: one project runs them.");
      test.setTimeout(90_000);
      await webkitHeaders(page, browserName);
      await page.goto(`${path}?try-it`);
      await demoReady(page);
      const reason = WITHOUT[path]?.[id];
      if (reason !== undefined) {
        const gone = id === "regular-hours" ? business(page, "/hours") : page.locator('main [data-hl-f$="/price"]');
        expect(await gone.count(), `${id} on ${path} can be done now: take it out of WITHOUT ("${reason}")`).toBe(0);
        return;
      }
      const driver = new TapDriver(page);
      const allowed = await SCRIPTS[id](driver, page);
      expect(await driver.saved(), `${id} saved a change`).toBe(true);
      const { taps, screens } = driver.result();
      if (process.env.TAP_REPORT) appendFileSync(process.env.TAP_REPORT, `${JSON.stringify({ id, page: path, taps, budget, screens: screens.length })}\n`);
      expect(taps, `${id} on ${path}`).toBeLessThanOrEqual(allowed);
    });
  }
}
