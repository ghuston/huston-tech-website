// The seven jobs every owner does often (tier 1), counted on this site's own Home and on each sample site (docs/demos.md), on a phone, as
// tap-budgets.spec.ts counts every job on the template's sample page. A page without the thing (no price on it, say) is named in WITHOUT, so
// a thing that disappears fails here. With TAP_REPORT set, each number is added to that file.
import { appendFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { siteConfig } from "../../site.config";
import { JOBS } from "../../src/edit-mode/jobs";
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
/** Taps above the budget, each with its reason: a closed day also takes one sentence (tap-budgets.spec.ts), and a page with no announcement yet has none to tap. */
const viaQuick = 3;

const sheet = (page: Page): Locator => page.getByRole("dialog");
const press = (page: Page, name: string): Locator => sheet(page).getByRole("button", { name, exact: true });
const business = (page: Page, pointer: string): Locator => page.locator(`[data-hl-doc="settings:business"] [data-hl-f="${pointer}"]`);
const noticeText = (page: Page): Locator => page.locator('[data-hl-doc="settings:notice"] [data-hl-f="/text"]');
const inFiveDays = (): string => dayAfter(todayIn(siteConfig.business.timeZone, new Date()), 5);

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
    return viaQuick;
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
    await d.type("Gift certificates are in");
    await d.tap(press(page, "Save"));
    await d.expectDrafted("Gift certificates are in");
    return viaQuick;
  },
  "fix-words": async (d, page) => {
    await words(d, page, page.locator("h1[data-hl-f], h1 [data-hl-f]").first(), "A headline I typed");
    return 2;
  },
  "swap-photo": async (d, page) => {
    const photo = page.locator("main [data-hl-photo]:visible").first();
    await d.tap(photo);
    await d.pickFile(press(page, "Choose a photo"), samplePhoto());
    await d.expectPhoto(photo);
    return 2;
  },
  "change-price": async (d, page) => {
    const price = page.locator('main [data-hl-f$="/price"]:visible').first();
    await d.tap(price);
    await d.type("18", { replace: true });
    await d.tap(press(page, "Done"));
    await d.expectShown(price, "18");
    return 2;
  },
  // The phone number, or the email on a page that shows no phone number.
  "contact-details": async (d, page) => {
    const phone = business(page, "/phone");
    if ((await phone.count()) > 0) await words(d, page, phone.last(), "(555) 555-0199");
    else await words(d, page, business(page, "/email").last(), "new@example.com");
    return 2;
  },
};

for (const path of PAGES) {
  test(`${path}: the seven jobs every owner does often take no more taps than their budget`, async ({ page, browserName }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "The numbers are a phone's: one project runs them.");
    test.setTimeout(120_000);
    await webkitHeaders(page, browserName);
    for (const { id, budget } of TIER_ONE) {
      await test.step(id, async () => {
        // Each job starts from the untouched page.
        await page.goto(`${path}?try-it`);
        await page.evaluate(() => sessionStorage.clear());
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
  });
}
