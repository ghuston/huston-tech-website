import { expect, test } from "@playwright/test";
import { activate, axeClean, changeWords, expectNoWrites, fillNewItem, isTouch, openMore, order, press, sheet, startWords, watch, webkitHeaders } from "./edit-sheet-support";
import { HOME_HEADLINE, HOME_HEADLINE_SHEET } from "./site-home";

// This site's own parts in Edit mode (the sheet of build 12), in try-it mode at 390 wide with no sign-in: the call button's words and
// where it goes, the first screen's credit line, a dotted list's items, the business email in a section (it shows on every page), and a
// section moved from More. The template's specs cover the rest on this site's pages (try-it-tiles.spec.ts).
const EVERY = "This shows on every page. A change here changes them all.";

test.describe("this site's sections in the sheet, try-it mode at 390 wide", () => {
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
    const label = page.locator('[data-block="home-hero"] a [data-hl-f="/link/label"]');
    const link = page.locator('[data-block="home-hero"] a:has([data-hl-f="/link/label"])');
    const before = await link.getAttribute("href");
    await changeWords(page, label, touch, "Book a call");
    await expect(label).toHaveText("Book a call");
    await expect(bar.getByText("1 change", { exact: true })).toBeVisible();

    await startWords(page, label, touch);
    await press(page.getByRole("button", { name: /^Where it goes: / }), touch);
    const goes = sheet(page, "Change where it goes");
    // The address is said without its "https://".
    await expect(goes.getByText(`Goes to: ${before!.replace(/^https:\/\//, "")}`)).toBeVisible();
    await axeClean(page);
    await goes.getByRole("button", { name: "How I work", exact: true }).click();
    await expect(goes).toBeHidden();
    await expect(link).toHaveAttribute("href", "/how-i-work");
    await expect(bar.getByText("2 changes", { exact: true })).toBeVisible();
    expectNoWrites(seen);
  });

  test("the first screen's credit line is tapped and changed, and the price line opens from the keyboard", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const seen = watch(page);
    await page.goto("/?try-it");
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("No changes yet")).toBeVisible();
    const caption = page.locator('[data-block="home-hero"] [data-hl-f="/credit"]');
    await expect(caption).toHaveText("Grant and Anaise Huston");
    // A tap has the words ready to type at once, under their plain name.
    await startWords(page, caption, touch);
    await expect(page.getByRole("dialog", { name: "Words" }).or(page.locator('[contenteditable][aria-label="Words"]')).first()).toBeVisible();
    await axeClean(page);
    await page.keyboard.press("Escape");
    await changeWords(page, caption, touch, "Grant and Anaise");
    await expect(caption).toHaveText("Grant and Anaise");
    await expect(bar.getByText("1 change", { exact: true })).toBeVisible();
    // Keyboard: the words are reachable with Tab and are ready to type with Enter.
    const line = page.locator('[data-block="home-hero"] [data-hl-f="/priceLine"]');
    await line.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("[contenteditable]")).toBeFocused();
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
    const add = page.getByRole("button", { name: "Add an item to What working with me is like", exact: true });
    await add.scrollIntoViewIfNeeded();
    await activate(page, add, touch);
    await fillNewItem(page, touch, "I write things down");
    await expect(items).toHaveCount(count + 1);
    await expect(items.last()).toContainText("I write things down");
    await expect(bar.getByText("1 change", { exact: true })).toBeVisible();
    await changeWords(page, items.last(), touch, "I write things down so nothing is lost.");
    await expect(items.last()).toHaveText("I write things down so nothing is lost.");
    await expect(bar.getByText("2 changes", { exact: true })).toBeVisible();
    await axeClean(page);
    const handle = page.locator('[data-block="dot-section"]').first().getByRole("button", { name: /: options$/ }).first();
    await handle.scrollIntoViewIfNeeded();
    await activate(page, handle, touch);
    await press(sheet(page, "Item").getByRole("button", { name: "Remove", exact: true }), touch);
    await expect(page.getByRole("group", { name: /^Item taken out, not published/ })).toBeVisible();
    await expect(bar.getByText("3 changes", { exact: true })).toBeVisible();
    await axeClean(page);
    expectNoWrites(seen);
  });

  test("the email in What happens next is the business email: its screen says it shows on every page", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/contact?try-it");
    await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
    const email = page.locator('[data-block="contact-next"] [data-hl-doc="settings:business"] [data-hl-f="/email"]');
    const more = await openMore(page, email, touch, "Email address");
    await expect(more.getByText(EVERY)).toBeVisible();
    await axeClean(page);
  });

  test("More moves a section down, and Back from a screen under More returns to it", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/?try-it");
    await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
    const before = await order(page);
    // The sample sites section can go down.
    const heading = page.locator('[data-block="home-samples"] [data-hl-f="/heading"]');
    const more = await openMore(page, heading, touch, "Headline");
    const part = more.getByRole("group", { name: "This part of the page" });
    await axeClean(page);
    await press(part.getByRole("button", { name: "How this part looks" }), touch);
    await press(page.getByRole("dialog").getByRole("button", { name: "Back", exact: true }), touch);
    await expect(part.getByRole("button", { name: "How this part looks" })).toBeFocused();
    await press(part.getByRole("button", { name: "Move down" }), touch);
    await expect.poll(() => order(page)).not.toEqual(before);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.sheet")).toBeHidden();
    // The top section's headline line is ready to type under its own name.
    await startWords(page, page.locator(HOME_HEADLINE).first(), touch);
    await expect(page.getByRole("dialog", { name: HOME_HEADLINE_SHEET }).or(page.locator(`[contenteditable][aria-label="${HOME_HEADLINE_SHEET}"]`)).first()).toBeVisible();
  });
});
