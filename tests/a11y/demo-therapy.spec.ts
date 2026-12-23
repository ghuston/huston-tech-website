import { expect, test } from "@playwright/test";
import { activate, axeClean, expectNoWrites, isTouch, typingBox, watch, webkitHeaders } from "./edit-sheet-support";

// The Same Side Couples Therapy sample site (/demos/therapy): the office hours show beside the phone number, and in try-it mode at
// 390 wide the visitor owns the practice: one change to the phone number changes every place that shows it, and hours, fees,
// photos and lists can be tapped or added to.

test.beforeEach(async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await webkitHeaders(page, browserName);
});

test("the office hours and every contact detail show on the page", async ({ page }) => {
  await page.goto("/demos/therapy");
  const hours = page.locator(".ss-hours dl").first();
  await expect(hours).toContainText("Monday to Thursday");
  await expect(hours).toContainText("10 am to 6 pm");
  await expect(hours).toContainText("Saturday and Sunday");
  await expect(page.locator(".ss-phone a")).toHaveAttribute("href", /^tel:/);
  await expect(page.locator(".ss-footer")).toContainText("(714) 555-0142");
  await expect(page.locator(".ss-footer")).toContainText("Costa Mesa, California");
  await axeClean(page);
});

test("as the owner: the phone changes everywhere, hours, a fee and a photo are marked, and the lists show an Add", async ({ page }, testInfo) => {
  const touch = isTouch(testInfo);
  const seen = watch(page);
  await page.goto("/demos/therapy?try-it");
  const bar = page.getByRole("region", { name: "Edit mode demo" });
  await expect(bar.getByText("No changes yet")).toBeVisible();
  await expect(page.locator('.ss-hours [data-hl-f="/hours"]')).toBeVisible();
  await expect(page.locator('[data-block="therapy-fees"] [data-hl-f="/rows/0/price"]')).toHaveText("$340");
  await expect(page.locator('[data-block="therapy-hero"] [data-hl-f="/image"]')).toBeVisible();
  for (const name of ["Add a question to Questions people ask", "Add an item to What it costs"]) await expect(page.locator("main").getByRole("button", { name, exact: true })).toBeVisible();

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
  await expect(page.getByText("(714) 555-0142")).toHaveCount(0);
  expectNoWrites(seen);
});
