import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { ABOUT_INTRO } from "./site-home";
import { activate, assets, axeClean, changeWords, expectNoWrites, isTouch, openSheet, ownerSession, pageFiles, scrollInstantly, startWords, watch, webkitHeaders } from "./edit-sheet-support";

// Edit mode's documents in a real browser (design E15), at phone width, as the sheet shows them since build 5: a post's title on the
// post's own page, the phone in the footer, an optional line emptied and typed back, and the same in try-it mode. /owner/** is
// answered by the real Worker route code over the editor's fakes, as in edit-mode.spec.ts.
// This site has no blog, so no post is a document of its own; the document shown on every page is the business details in the
// footer (src/content/business.json). Its phone is empty here and shows nothing, so the email is the field the tests use. An email
// is optional but must be one address, which stands in for the template's required post title.
const EMAIL = 'footer [data-hl-doc="settings:business"] [data-hl-f="/email"]';
// The Worker's fake site starts from the template's business details; this site's own are put in, so the footer email is the real one.
const BUSINESS = "src/content/business.json";
/**
 * The editor scrolls the footer email clear of the bar, which leaves the footer's link row under the sticky header, and axe then
 * reports those links as partly covered. The scan runs from the top of the page, where nothing is.
 */
const axeAtTop = async (page: Page): Promise<void> => {
  await scrollInstantly(page, "top");
  await axeClean(page);
};
const EMPTY = "This line will be removed";

test.describe("documents in Edit mode, at 390 wide", () => {
  test.beforeEach(async ({ page, context, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // The ask box is on, so the test can show that a document field (the footer email) offers no ask and no suggestions in its sheet.
    await ownerSession(page, context, browserName, { ...pageFiles(), [BUSINESS]: readFileSync(BUSINESS, "utf8") }, { ai: {}, assets });
  });

  test("the footer email is edited where it shows, and a wrong address is refused in words", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/");
    const bar = page.getByRole("region", { name: "Edit mode" });
    await expect(bar).toBeVisible();
    await expect(bar.getByText("No unpublished changes")).toBeVisible();

    const email = page.locator(EMAIL);
    await expect(email).toHaveAttribute("tabindex", "0");
    await axeClean(page);

    // A document field is not part of the page's words, so its sheet offers no ask and no suggestions.
    const dlg = await openSheet(page, email, touch, "Email address");
    await expect(dlg.getByRole("button", { name: "Text", exact: true })).toBeVisible();
    await expect(dlg.getByRole("group", { name: "Suggestions" })).toHaveCount(0);
    // The ask row has nothing to aim at, so it leads to the Send screen.
    await expect(dlg.getByRole("button", { name: "Rewrite it for me" })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dlg).toBeHidden();
    await expect(email).not.toHaveAttribute("data-hl-target", /.*/);

    const original = await email.innerText();
    const box = await startWords(page, email, touch);
    await axeAtTop(page);
    // An address that is not one address is refused, in words.
    if (touch) {
      await box.fill("not an email");
      await box.press("Enter");
      await expect(page.getByRole("dialog").getByRole("alert").last()).toContainText("not one email address");
      await box.fill("hello@example.com");
      await box.press("Enter");
    } else {
      await page.keyboard.press("Control+A");
      await page.keyboard.type("not an email");
      await page.keyboard.press("Enter");
      await expect(page.getByRole("region", { name: "Edit text" })).toContainText("not one email address");
      await page.keyboard.press("Control+A");
      await page.keyboard.type("hello@example.com");
      await page.keyboard.press("Enter");
    }
    await expect(email).toHaveText("hello@example.com");
    await expect(email).toHaveAttribute("data-hl-changed", "draft");
    await expect(bar.getByText("1 unpublished change")).toBeVisible();

    // The draft is the owner's, so it shows in the footer of another page too.
    await page.goto("/about");
    await expect(page.locator(EMAIL)).toHaveText("hello@example.com");
    await expect(bar.getByText("1 unpublished change")).toBeVisible();

    const before = bar.getByRole("button", { name: "Show before" });
    await activate(page, before, touch);
    await expect(page.locator(EMAIL)).toHaveText(original);
    await activate(page, before, touch);

    await activate(page, bar.getByRole("button", { name: "Review and publish" }), touch);
    const dialog = page.getByRole("dialog", { name: "Review your changes" });
    await expect(dialog).toContainText("hello@example.com");
    await axeClean(page);
  });

  test("an optional line is emptied, shows that it will be removed, and can be typed back", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/about");
    const bar = page.getByRole("region", { name: "Edit mode" });
    await expect(bar.getByText("No unpublished changes")).toBeVisible();
    const intro = page.locator(ABOUT_INTRO).first();
    const original = await intro.innerText();

    await changeWords(page, intro, touch, "");
    await expect(intro).toHaveText(EMPTY);
    await expect(intro).toHaveAttribute("data-hl-empty", "");
    await expect(intro).toHaveAttribute("tabindex", "0");
    await expect(bar.getByText("1 unpublished change")).toBeVisible();
    await axeClean(page);

    await page.reload();
    await expect(intro).toHaveText(EMPTY);
    const box = await intro.boundingBox();
    expect(box!.height).toBeGreaterThan(10);

    // The marker is tapped like the words were, and the words field starts empty.
    const field = await startWords(page, intro, touch);
    if (touch) await expect(field).toHaveValue("");
    else await expect(field).toHaveText("");
    if (touch) {
      await field.fill("Back for good");
      await field.press("Enter");
    } else {
      await page.keyboard.type("Back for good");
      await page.keyboard.press("Enter");
    }
    await expect(intro).toHaveText("Back for good");
    await expect(intro).not.toHaveAttribute("data-hl-empty", /.*/);

    await changeWords(page, intro, touch, original);
    await expect(intro).toHaveText(original);
    await expect(bar.getByText("No unpublished changes")).toBeVisible();
  });
});

test("the showcase marks a team member's photo as the document's, and shows the example business details unmarked", async ({ page }) => {
  await page.goto("/blocks");
  await expect(page.locator('[data-hl-doc="item:team/example"] [data-hl-f="/photo"]').first()).toBeAttached();
  await expect(page.locator('[data-block="business-details"] [data-hl-doc]')).toHaveCount(0);
  await expect(page.locator('[data-block="business-details"] [data-hl-f]:not([data-hl-f="/heading"])')).toHaveCount(0);
});

test.describe("documents in try-it mode, at 390 wide", () => {
  test("the footer email changes in the tab, and nothing is sent", async ({ page, browserName }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
    const seen = watch(page);
    await page.goto("/?try-it");
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar).toBeVisible();
    await expect(bar.getByText("No changes yet")).toBeVisible();

    const email = page.locator(EMAIL);
    await expect(email).toHaveAttribute("tabindex", "0");
    await axeClean(page);
    // The demo reads and writes nothing on the site, so it has no server to refuse an address: the change shows in the tab.
    const box = await startWords(page, email, touch);
    if (touch) {
      await box.fill("demo@example.com");
      await box.press("Enter");
    } else {
      await page.keyboard.press("Control+A");
      await page.keyboard.type("demo@example.com");
      await page.keyboard.press("Enter");
    }
    await expect(email).toHaveText("demo@example.com");
    await expect(bar.getByText("1 change, only in this tab")).toBeVisible();
    await axeAtTop(page);

    expect(seen.some((r) => new URL(r.url()).pathname === "/_try-it/docs.json")).toBe(true);
    expectNoWrites(seen);
  });

  test("an optional line on the page is emptied and typed back in the tab", async ({ page, browserName }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
    await page.goto("/about?try-it");
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("No changes yet")).toBeVisible();
    const intro = page.locator(ABOUT_INTRO).first();
    await changeWords(page, intro, touch, "");
    await expect(intro).toHaveText(EMPTY);
    await expect(bar.getByText("1 change, only in this tab")).toBeVisible();
    await axeClean(page);
  });
});
