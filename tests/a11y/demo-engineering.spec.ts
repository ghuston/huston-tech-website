import { expect, test, type Page } from "@playwright/test";
import { activate, axeClean, isTouch, typingBox, watch, webkitHeaders } from "./edit-sheet-support";

// The Fieldnote Civil sample site (/demos/engineering) in the try-it demo, at 390 wide: the firm's facts have one home, the
// office hours and photos carry marks, the services table ends with its Add, and nothing is sent.

const block = (page: Page, type: string) => page.locator(`[data-block="${type}"]`);

test("the page is accessible and shows the office hours and the announcement", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demos/engineering", { waitUntil: "networkidle" });
  await expect(page.locator(".demo-hours dt").first()).toHaveText("Monday to Friday");
  await expect(page.getByText("Proposals come back in writing within 2 to 3 business days.")).toBeVisible();
  await expect(page.getByRole("link", { name: "(714) 555-0151" })).toHaveCount(2);
  await axeClean(page);
});

test("in the demo one new phone number shows everywhere, and hours, photo and services can be changed", async ({ page, browserName }, testInfo) => {
  const touch = isTouch(testInfo);
  const seen = watch(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await webkitHeaders(page, browserName);
  await page.goto("/demos/engineering?try-it");
  await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();

  await expect(block(page, "engineering-proposal").locator('[data-hl-f="/hours"]')).toHaveCount(1);
  await expect(block(page, "engineering-band").locator('[data-hl-f="/image"]')).toHaveCount(1);
  await expect(block(page, "engineering-services").getByRole("button", { name: /^Add a service to / })).toBeVisible();

  const phones = page.locator('[data-hl-f="/phone"]');
  await expect(phones).toHaveCount(2);
  await phones.first().scrollIntoViewIfNeeded();
  await activate(page, phones.first(), touch);
  const box = await typingBox(page, touch);
  await box.fill("(714) 555-0177");
  if (touch) await activate(page, page.getByRole("button", { name: "Done", exact: true }), touch);
  else await page.keyboard.press("Enter");
  await expect(phones).toHaveText(["(714) 555-0177", "(714) 555-0177"]);
  expect(seen.filter((request) => /\/(api|owner)\//.test(new URL(request.url()).pathname)).map((request) => request.url())).toEqual([]);
});
