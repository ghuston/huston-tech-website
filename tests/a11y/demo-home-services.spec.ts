import { expect, test, type Page } from "@playwright/test";
import { axeClean, isTouch, openThing, press, watch, webkitHeaders } from "./edit-sheet-support";

// The Harbor & Oak sample showroom (/demos/home-services) in the try-it demo, at 390 wide: the business's facts have one home,
// the showroom hours, prices and photos carry marks, the gallery and the questions end with their Add, and nothing is sent.

const block = (page: Page, type: string) => page.locator(`[data-block="${type}"]`);

test("the page is accessible and shows the showroom hours and the announcement", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demos/home-services", { waitUntil: "networkidle" });
  await expect(page.locator(".demo-hours dt").first()).toHaveText("Monday to Friday");
  await expect(page.getByText("Free in-home estimates, including some evenings.")).toBeVisible();
  await expect(page.getByRole("link", { name: "(714) 555-0163" })).toHaveCount(3);
  await axeClean(page);
});

test("in the demo one new phone number shows everywhere, and hours, a price, photos and lists can be changed", async ({ page, browserName }, testInfo) => {
  const touch = isTouch(testInfo);
  const seen = watch(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await webkitHeaders(page, browserName);
  await page.goto("/demos/home-services?try-it");
  await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();

  await expect(block(page, "home-services-showroom").locator('[data-hl-f="/hours"]')).toHaveCount(1);
  await expect(block(page, "home-services-chooser").locator('[data-hl-f="/panels/0/rows/0/price"]')).toHaveText("$5 to $9 per sq ft");
  await expect(block(page, "home-services-hero").locator('[data-hl-f="/image"]')).toHaveCount(1);
  await expect(block(page, "home-services-gallery").getByRole("button", { name: /^Add (a photo|photos) to / })).toBeVisible();
  await expect(block(page, "home-services-faq").getByRole("button", { name: /^Add a question to / })).toBeVisible();

  const phones = page.locator('[data-hl-f="/phone"]');
  await expect(phones).toHaveCount(3);
  // A tap on the number opens the business's contact screen.
  const contact = await openThing(page, phones.first(), touch, "Phone, email and address");
  await contact.getByLabel("Phone", { exact: true }).fill("(714) 555-0177");
  await press(contact.getByRole("button", { name: "Save", exact: true }), touch);
  await expect(phones).toHaveText(["(714) 555-0177", "(714) 555-0177", "(714) 555-0177"]);
  expect(seen.filter((request) => /\/(api|owner)\//.test(new URL(request.url()).pathname)).map((request) => request.url())).toEqual([]);
});
