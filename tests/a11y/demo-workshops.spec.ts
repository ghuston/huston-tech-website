import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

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

test.describe("Overprint Studio demo", () => {
  test("a booking, a gift certificate, and the certificate used in a second booking", async ({ page }) => {
    const origin = new URL(test.info().project.use.baseURL ?? "http://localhost:4822").origin;
    const foreign: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (url.startsWith("data:") || url.startsWith("blob:")) return;
      // Only plain reads of the page's own files: no other origin, no POST or other write, nothing under /api/.
      if (!url.startsWith(origin) || !["GET", "HEAD"].includes(request.method()) || new URL(url).pathname.startsWith("/api/")) foreign.push(`${request.method()} ${url}`);
    });

    await page.goto("/demos/workshops", { waitUntil: "networkidle" });
    await ready(page);
    const book = page.locator("#book-a-class");
    const gift = page.locator("#gift-certificates");
    await expectClean(page, "the page");

    async function bookClass(name: string, dayIndex: number, details: boolean) {
      await book.getByText(name, { exact: true }).first().click();
      await expectClean(page, "step 1");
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
      await expectClean(page, "step 2");
      await book.getByRole("button", { name: "Choose how many" }).click();
      const more = book.getByRole("button", { name: "One more person" });
      if (await more.isEnabled()) await more.click();
      await expect(book.locator(".op-formula")).toContainText("×");
      await expectClean(page, "step 3");
      await book.getByRole("button", { name: "Add your details" }).click();
      if (details) {
        await book.getByRole("button", { name: "Review your booking" }).click();
        await expect(book.getByText("Please tell us your name.")).toBeVisible();
        await expectClean(page, "step 4 with errors");
      }
      await book.getByLabel("Your name").fill("Sam Rivera");
      await book.getByLabel("Email").fill("sam@example.com");
      await book.getByRole("button", { name: "Review your booking" }).click();
      await expect(book.getByRole("heading", { name: "Check it over" })).toBeFocused();
    }

    await bookClass("Linocut Basics", 0, true);
    await expectClean(page, "step 5");
    await book.getByRole("button", { name: "Confirm booking" }).click();
    await expect(book.getByRole("heading", { name: "You're in." })).toBeFocused();
    await expect(book.getByText("This was a demo. Nothing was charged and no email was sent.")).toBeVisible();
    await expectClean(page, "the booking confirmation");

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

    await book.getByRole("button", { name: "Book another class" }).click();
    await bookClass("Letterpress Cards", 1, false);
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

    expect(foreign, `requests that were not a plain read of the page's own files: ${foreign.join(", ")}`).toEqual([]);
  });
});
