import { expect, test } from "@playwright/test";
import { axeClean, changeWords, expectNoWrites, isTouch, openScreen, openSheet, order, press, sheet, tile, watch, webkitHeaders } from "./edit-sheet-support";
import { HOME_HEADLINE, HOME_HEADLINE_SHEET } from "./site-home";

// This site's own parts in the tile sheet (Edit mode build 6), in try-it mode at 390 wide with no sign-in: the call button's words and
// where it goes, the Home card stack's words, a dotted list's items, the business email in a section (it shows on every page), and a
// section moved from its own screen. The template's specs cover the rest on this site's pages (try-it-tiles.spec.ts).
const EVERY = "This shows on every page. A change here changes them all.";

test.describe("this site's sections in the tile sheet, try-it mode at 390 wide", () => {
  test.beforeEach(async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
  });

  test("the call button's words change, and where it goes changes to another page", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const seen = watch(page);
    await page.goto("/?try-it");
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("No changes yet")).toBeVisible();
    const label = page.locator('[data-block="home-hero"] a [data-hl-f="/cta/label"]');
    const link = page.locator('[data-block="home-hero"] a:has([data-hl-f="/cta/label"])');
    const before = await link.getAttribute("href");
    await changeWords(page, label, touch, "Book a call");
    await expect(label).toHaveText("Book a call");
    await expect(bar.getByText("1 change, only in this tab")).toBeVisible();

    const dlg = await openSheet(page, label, touch, "Button");
    const screen = await openScreen(page, dlg, "Button", touch);
    await press(screen.getByRole("button", { name: "Change where it goes" }), touch);
    const goes = sheet(page, "Change where it goes");
    await expect(goes.getByText(`Goes to: ${before}`)).toBeVisible();
    await axeClean(page);
    await goes.getByRole("button", { name: "How I work", exact: true }).click();
    await expect(goes).toBeHidden();
    await expect(link).toHaveAttribute("href", "/how-i-work");
    await expect(bar.getByText("2 changes, only in this tab")).toBeVisible();
    expectNoWrites(seen);
  });

  test("a word on the Home card stack is tapped and changed; the picture reads as a labelled group while editing", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const seen = watch(page);
    await page.goto("/?try-it");
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("No changes yet")).toBeVisible();
    const name = page.locator('[data-block="home-hero"] [data-hl-f="/stack/board/rows/0/name"]');
    await expect(name).toHaveText("Dana Ortiz");
    await expect(page.locator('[data-block="home-hero"] figure')).toHaveAttribute("role", "group");
    const dlg = await openSheet(page, name, touch, "Words");
    await expect(tile(dlg, "Text")).toBeVisible();
    await axeClean(page);
    await page.keyboard.press("Escape");
    await changeWords(page, name, touch, "Sam Rivera");
    await expect(name).toHaveText("Sam Rivera");
    await expect(bar.getByText("1 change, only in this tab")).toBeVisible();
    // Keyboard: the words are reachable with Tab and open their sheet with Enter.
    const said = page.locator('[data-block="home-hero"] [data-hl-f="/stack/say/said"]');
    await said.focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page, "Paragraph")).toBeVisible();
    expectNoWrites(seen);
  });

  test("an item of a dotted list is added and taken out", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const seen = watch(page);
    await page.goto("/about?try-it");
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("No changes yet")).toBeVisible();
    const items = page.locator('[data-block="dot-section"]').first().locator('[data-hl-f$="/text"]');
    const count = await items.count();
    expect(count).toBeGreaterThan(1);
    await items.last().scrollIntoViewIfNeeded();
    const add = await openScreen(page, await openSheet(page, items.last(), touch), "New", touch);
    await press(add.getByRole("button", { name: "Item in this list" }), touch);
    await expect(items).toHaveCount(count + 1);
    await expect(items.last()).toBeFocused();
    await changeWords(page, items.last(), touch, "I write things down so nothing is lost.");
    await expect(bar.getByText("2 changes, only in this tab")).toBeVisible();
    await axeClean(page);
    await items.first().scrollIntoViewIfNeeded();
    const out = await openScreen(page, await openSheet(page, items.first(), touch), "Section", touch);
    await press(out.getByRole("button", { name: "Take out this item" }), touch);
    await expect(page.getByRole("group", { name: /^Item taken out, not published/ })).toBeVisible();
    await expect(bar.getByText("3 changes, only in this tab")).toBeVisible();
    await axeClean(page);
    expectNoWrites(seen);
  });

  test("the email in What happens next is the business email: its screen says it shows on every page", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/contact?try-it");
    await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
    const email = page.locator('[data-block="contact-next"] [data-hl-doc="settings:business"] [data-hl-f="/email"]');
    const dlg = await openSheet(page, email, touch, "Email address");
    await expect(dlg.getByText(EVERY)).toBeVisible();
    await axeClean(page);
  });

  test("Section moves a section down from its own screen, and Back returns to the tiles", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/?try-it");
    await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
    const before = await order(page);
    // The second section (What I'm installing now) can go down.
    const heading = page.locator('[data-block="home-installing"] [data-hl-f="/heading"]');
    const dlg = await openSheet(page, heading, touch, "Headline");
    const screen = await openScreen(page, dlg, "Section", touch);
    await axeClean(page);
    await screen.getByRole("button", { name: "Move down" }).click();
    await expect.poll(() => order(page)).not.toEqual(before);
    await screen.getByRole("button", { name: "Back", exact: true }).click();
    await expect(tile(sheet(page), "Section")).toBeFocused();
    await page.keyboard.press("Escape");
    // The top section's headline line names itself "Words".
    await expect(page.locator(HOME_HEADLINE).first()).toBeVisible();
    await openSheet(page, page.locator(HOME_HEADLINE).first(), touch, HOME_HEADLINE_SHEET);
  });
});
