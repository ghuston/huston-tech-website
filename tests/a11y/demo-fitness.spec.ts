import { expect, test } from "@playwright/test";
import { activate, axeClean, expectNoWrites, isTouch, typingBox, watch, webkitHeaders } from "./edit-sheet-support";

// The Longhand Strength sample site (/demos/fitness): the hours show from the studio's own details, and in try-it mode at 390 wide
// the visitor owns the studio: one change to the phone number changes every place that shows it, and hours, prices, photos and
// lists can be tapped or added to.

test.beforeEach(async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await webkitHeaders(page, browserName);
});

test("the opening hours and every contact detail show on the page", async ({ page }) => {
  await page.goto("/demos/fitness");
  const hours = page.locator(".lh-hours dl").first();
  await expect(hours).toContainText("Monday to Friday");
  await expect(hours).toContainText("6 am to 7:45 pm");
  await expect(hours).toContainText("Sunday");
  await expect(page.locator(".lh-phone a")).toHaveAttribute("href", /^tel:/);
  await expect(page.locator(".lh-footer")).toContainText("(714) 555-0173");
  await expect(page.locator(".lh-footer")).toContainText("Costa Mesa, California");
  await axeClean(page);
});

test("as the owner: the phone changes everywhere, hours, a price and a photo are marked, and the lists show an Add", async ({ page }, testInfo) => {
  const touch = isTouch(testInfo);
  const seen = watch(page);
  await page.goto("/demos/fitness?try-it");
  const bar = page.getByRole("region", { name: "Edit mode demo" });
  await expect(bar.getByText("No changes yet")).toBeVisible();
  await expect(page.locator('.lh-hours [data-hl-f="/hours"]')).toBeVisible();
  await expect(page.locator('[data-block="fitness-prices"] [data-hl-f="/plans/0/price"]')).toHaveText("$99");
  await expect(page.locator('[data-block="fitness-hero"] [data-hl-f="/image"]')).toBeVisible();
  for (const name of ["Add a team member to Your coaches", "Add a question to Five questions", "Add a photo to The room", "Add an item to What it costs"]) await expect(page.locator("main").getByRole("button", { name, exact: true })).toBeVisible();

  const phones = page.locator('[data-hl-f="/phone"]');
  await expect(phones).toHaveCount(2);
  const first = phones.first();
  await first.scrollIntoViewIfNeeded();
  await activate(page, first, touch);
  await typingBox(page, touch);
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("(714) 555-0188");
  await page.keyboard.press("Enter");
  await expect(bar.getByText("1 change", { exact: false })).toBeVisible();
  await expect(phones).toHaveText(["(714) 555-0188", "(714) 555-0188"]);
  await expect(page.getByText("(714) 555-0173")).toHaveCount(0);
  expectNoWrites(seen);
});
