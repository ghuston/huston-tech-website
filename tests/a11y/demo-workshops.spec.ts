import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { money, priceAmount } from "../../src/site-blocks/demos/workshops/logic";
import { changeFooterPhone, isTouch, webkitHeaders } from "./edit-sheet-support";

// Overprint Studio (/demos/workshops): the booking from class to confirmation, the gift certificate flow, and the certificate's
// code used in a second booking. Axe runs on every step; no request may leave for another origin (the flows send nothing).

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

async function expectClean(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations, `Accessibility violations on ${label}: ${results.violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`).join("; ")}`).toEqual([]);
}

/** Waits until React has attached the booking's and the certificate's submit handlers. */
async function ready(page: Page) {
  await page.waitForFunction(() => {
    const forms = [...document.querySelectorAll("#book-a-class form, #gift-certificates form")];
    return forms.length === 2 && forms.every((form) => Object.keys(form).some((key) => key.startsWith("__reactProps") && typeof (form as unknown as Record<string, { onSubmit?: unknown }>)[key]?.onSubmit === "function"));
  });
}

/** Records every request that is not a plain read of the page's own files: another origin, a POST or other write, anything under /api/. */
function watchForeign(page: Page): string[] {
  const origin = new URL(test.info().project.use.baseURL ?? "http://localhost:4822").origin;
  const foreign: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (url.startsWith("data:") || url.startsWith("blob:")) return;
    if (!url.startsWith(origin) || !["GET", "HEAD"].includes(request.method()) || new URL(url).pathname.startsWith("/api/")) foreign.push(`${request.method()} ${url}`);
  });
  return foreign;
}
const expectNothingSent = (foreign: string[]) => expect(foreign, `requests that were not a plain read of the page's own files: ${foreign.join(", ")}`).toEqual([]);

async function open(page: Page) {
  await page.goto("/demos/workshops", { waitUntil: "networkidle" });
  await ready(page);
}

/** The booking from the class to "Check it over". `details` also proves the empty form is refused; `audit` false skips axe on steps another pass has scanned. */
async function bookClass(page: Page, name: string, dayIndex: number, details: boolean, audit = true) {
  const scan = async (label: string) => {
    if (audit) await expectClean(page, label);
  };
  const book = page.locator("#book-a-class");
  await book.getByText(name, { exact: true }).first().click();
  await scan("step 1");
  await book.getByRole("button", { name: "Choose a day and time" }).click();
  await expect(book.getByRole("heading", { name: "Which day and time?" })).toBeFocused();
  // Seats are made up from the date, so take the first day (from dayIndex on) that has a time that is not sold out.
  const open = book.locator(".op-time:not([data-off])");
  const days = book.locator(".op-day:not([data-off])");
  for (let i = dayIndex; i < (await days.count()); i += 1) {
    await days.nth(i).click();
    if ((await open.count()) > 0) break;
  }
  await open.last().click();
  await scan("step 2");
  await book.getByRole("button", { name: "Choose how many" }).click();
  const more = book.getByRole("button", { name: "One more person" });
  if (await more.isEnabled()) await more.click();
  await expect(book.locator(".op-formula")).toContainText("×");
  await scan("step 3");
  await book.getByRole("button", { name: "Add your details" }).click();
  if (details) {
    await book.getByRole("button", { name: "Review your booking" }).click();
    await expect(book.getByText("Please tell us your name.")).toBeVisible();
    await scan("step 4 with errors");
  }
  await book.getByLabel("Your name").fill("Sam Rivera");
  await book.getByLabel("Email").fill("sam@example.com");
  await book.getByRole("button", { name: "Review your booking" }).click();
  await expect(book.getByRole("heading", { name: "Check it over" })).toBeFocused();
}

test.describe("Overprint Studio demo", () => {
  test("a booking from class to confirmation, then another one from the start", async ({ page }) => {
    const foreign = watchForeign(page);
    await open(page);
    const book = page.locator("#book-a-class");
    await expectClean(page, "the page");

    await bookClass(page, "Linocut Basics", 0, true);
    await expectClean(page, "step 5");
    await book.getByRole("button", { name: "Confirm booking" }).click();
    await expect(book.getByRole("heading", { name: "You're in." })).toBeFocused();
    await expect(book.getByText("This was a demo. Nothing was charged and no email was sent.")).toBeVisible();
    await expectClean(page, "the booking confirmation");

    await book.getByRole("button", { name: "Book another class" }).click();
    // The second pass proves the form starts again and reaches the review; its steps are scanned in the test below.
    await bookClass(page, "Letterpress Cards", 1, false, false);
    expectNothingSent(foreign);
  });

  test("a gift certificate, and its code used in a booking", async ({ page }) => {
    const foreign = watchForeign(page);
    await open(page);
    const book = page.locator("#book-a-class");
    const gift = page.locator("#gift-certificates");

    await gift.getByLabel("To", { exact: true }).fill("Alex");
    await gift.getByLabel("From", { exact: true }).fill("Sam");
    await expectClean(page, "gift step 1");
    await gift.getByRole("button", { name: "Review the certificate" }).click();
    await expectClean(page, "gift review");
    await gift.getByRole("button", { name: "Confirm certificate" }).click();
    await expect(gift.getByRole("heading", { name: "Your certificate is ready." })).toBeFocused();
    const code = (await gift.locator(".op-cert-code strong").innerText()).trim();
    expect(code).toMatch(/^OP-GIFT-[A-Z0-9]{4}$/);
    await expectClean(page, "the gift confirmation");

    await bookClass(page, "Letterpress Cards", 1, false);
    await book.getByLabel("Gift certificate code (optional)").fill("OP-GIFT-NOPE");
    await book.getByRole("button", { name: "Apply" }).click();
    await expect(book.getByText("That isn't a code this demo made.")).toBeVisible();
    await expectClean(page, "step 5 with a refused code");
    await book.getByLabel("Gift certificate code (optional)").fill(code);
    await book.getByRole("button", { name: "Apply" }).click();
    await expect(book.getByText("Gift certificate").first()).toBeVisible();
    await expect(book.locator(".op-totals-sum")).toContainText("$");
    await expectClean(page, "step 5 with the certificate applied");
    await book.getByRole("button", { name: "Confirm booking" }).click();
    await expect(book.getByRole("heading", { name: "You're in." })).toBeFocused();
    expectNothingSent(foreign);
  });
});

test("a class price is read from its text", () => {
  expect([priceAmount("$68"), priceAmount("$1,200"), priceAmount("$12.50 a seat"), priceAmount("ask us")]).toEqual([68, 1200, 12.5, 0]);
  expect([money(68), money(12.5), money(12.1 * 3)]).toEqual(["$68", "$12.50", "$36.30"]);
});

test("the booking takes each class's price from its ticket, also after the editor changes it", async ({ page }) => {
  await page.goto("/demos/workshops", { waitUntil: "networkidle" });
  await ready(page);
  const pick = page.locator("#book-a-class .op-pick-price").first();
  await expect(pick).toContainText("$68");
  // What the editor does when the owner saves a new price: the ticket's words change in place.
  await page.locator('[data-op-price="Linocut Basics"]').evaluate((node) => (node.textContent = "$72"));
  await expect(pick).toContainText("$72");
});

test("in try-it mode one phone number is the whole site's, and hours, a price, a photo and the lists can be changed", async ({ page, browserName }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await webkitHeaders(page, browserName);
  await page.goto("/demos/workshops?try-it");
  await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();

  await expect(page.locator('.op-footer [data-hl-f="/hours"]')).toHaveCount(1);
  await expect(page.locator('.op-classes [data-hl-f="/tickets/0/price"]')).toHaveText("$68");
  await expect(page.locator('.op-hero [data-hl-f="/image"]')).toHaveCount(1);
  await expect(page.getByRole("button", { name: /^Add a service/ })).toHaveCount(1);
  await expect(page.getByRole("button", { name: /^Add a question/ })).toHaveCount(1);

  const phones = page.locator('[data-demo] a[href^="tel:"]');
  await expect(phones).toHaveCount(5);
  await changeFooterPhone(page, page.locator('.op-footer [data-hl-f="/phone"]'), isTouch(testInfo), "(949) 555-0199");
  await expect(phones).toHaveText(Array<string>(5).fill("(949) 555-0199"));
  await expect(page.locator("[data-demo]")).not.toContainText("555-0124");
});
