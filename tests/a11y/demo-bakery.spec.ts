import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { daysOfRun, weekFromRows } from "../../src/site-blocks/demos/bakery/shared/hours";
import { priceCents } from "../../src/site-blocks/demos/bakery/shared/price";
import { changeFooterPhone, isTouch, webkitHeaders } from "./edit-sheet-support";

// The Navel & Rye Bakehouse sample site (/demos/bakery): the open-now line, today's row and the Out of the oven stamps appear
// after load, and both order-ahead flows (a pickup pre-order and a catering request) run to their success states, with axe on
// each state. The clock is fixed at Monday 2026-12-14 10:00, the time the preview screenshots use, so the bakery is open until
// 2 pm and five of the eight bakes are out. Nothing may leave for any address but the page's own.

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

async function expectClean(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations, `Accessibility violations on ${label}: ${results.violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`).join("; ")}`).toEqual([]);
}

async function open(page: Page) {
  // Collected from the first request on: nothing but GETs for the page's own files may leave, and nothing may call /api/.
  const foreign: string[] = [];
  let origin = "";
  page.on("request", (request) => {
    const url = request.url();
    if (url.startsWith("data:")) return;
    const own = origin !== "" ? url.startsWith(origin) : /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(url);
    if (!own || !["GET", "HEAD"].includes(request.method()) || new URL(url).pathname.startsWith("/api/")) foreign.push(`${request.method()} ${url}`);
  });
  await page.clock.install({ time: new Date("2026-12-14T10:00:00") });
  await page.goto("/demos/bakery", { waitUntil: "networkidle" });
  origin = new URL(page.url()).origin;
  // The form hydrates on its own after the page: its submit button is disabled until then.
  await expect(page.getByRole("button", { name: "Send my pickup order" })).toBeEnabled();
  return foreign;
}

test("the open-now line, today's row and the oven stamps appear after load", async ({ page }) => {
  await open(page);
  await expect(page.locator(".nr-status")).toContainText("Open now, until 2 pm");
  await expect(page.locator(".nr-week dl > div[data-today] dt")).toContainText("Monday");
  await expect(page.locator(".nr-week dl > div[data-today] dt")).toHaveAttribute("aria-current", "date");
  await expect(page.locator(".nr-week dl > div[data-today]")).toHaveCount(1);
  await expect(page.locator(".nr-slot[data-out]")).toHaveCount(5);
  await expect(page.locator(".nr-slot[data-out] .nr-stamp").first()).toBeVisible();
  await expect(page.locator(".nr-slot:not([data-out]) .nr-stamp").first()).toBeHidden();
  await expectClean(page, "/demos/bakery");
});

test("a pickup pre-order and a catering request each reach their success state and send nothing", async ({ page }) => {
  const foreign = await open(page);
  const card = page.locator(".nr-order-card");
  await card.scrollIntoViewIfNeeded();

  // Pickup pre-order: an empty send shows its errors, then a real one.
  await page.getByRole("button", { name: "Send my pickup order" }).click();
  await expect(card.locator(".nr-err").first()).toHaveText("Add at least one item.");
  await expectClean(page, "the pre-order form with errors");
  await page.getByRole("button", { name: "One more Morning bun" }).click();
  await page.getByRole("button", { name: "One more Morning bun" }).click();
  await page.getByRole("button", { name: "One more Country rye" }).click();
  await expect(card.locator(".nr-total")).toContainText("$20.50");
  await expect(card.locator(".nr-day", { hasText: "Tue" })).toContainText("closed");
  await card.locator(".nr-day", { hasText: "Wed" }).click();
  await card.getByLabel("Pickup time").selectOption({ index: 2 });
  await card.getByLabel("Name", { exact: true }).fill("Alex");
  await card.getByLabel("Phone").fill("(714) 555-0123");
  await page.getByRole("button", { name: "Send my pickup order" }).click();
  await expect(card.getByRole("heading", { name: /text you by 4 pm the day before/ })).toBeFocused();
  await expect(card).toContainText("Morning bun: 2");
  await expect(card).toContainText("Demo form. Nothing was sent.");
  await expectClean(page, "the pre-order confirmation");

  // Catering: start again, switch kind, and send a real request.
  await page.getByRole("button", { name: "Start a new order" }).click();
  await card.getByText("Catering for a group").click();
  await page.getByRole("button", { name: "Send my catering request" }).click();
  await expect(card.locator(".nr-err").first()).toHaveText("Enter a head count from 10 to 200.");
  await expectClean(page, "the catering form with errors");
  await card.getByLabel("How many people?").fill("24");
  await card.getByLabel("Date").fill("2026-12-22");
  await expect(card.locator(".nr-err").first()).toHaveText("We're closed that day. Pick another.");
  await card.getByLabel("Date").fill("2026-12-23");
  await card.getByLabel("Time", { exact: true }).selectOption({ index: 2 });
  await card.getByText("Breakfast pastries").click();
  await card.getByText("Coffee service").click();
  await card.getByLabel("Details").fill("Friday team meeting, one nut-free tray.");
  await card.getByLabel("Name", { exact: true }).fill("Sam");
  await card.getByLabel("Email").fill("sam@example.com");
  await card.getByLabel("Phone").fill("7145550142");
  await page.getByRole("button", { name: "Send my catering request" }).click();
  await expect(card.getByRole("heading", { name: /email you within a day/ })).toBeFocused();
  await expect(card).toContainText("Breakfast pastries");
  await expect(card).toContainText("Demo form. Nothing was sent.");
  await expectClean(page, "the catering confirmation");

  expect(foreign, `requests that were not a plain GET or HEAD to the page's own address: ${foreign.join(", ")}`).toEqual([]);
});

test("a run of days in the hours covers each of its days, and a price is read from its text", () => {
  expect(daysOfRun("Monday")).toEqual([1]);
  expect(daysOfRun("Saturday and Sunday")).toEqual([6, 0]);
  expect(daysOfRun("Wednesday to Friday")).toEqual([3, 4, 5]);
  expect(daysOfRun("Friday to Sunday")).toEqual([5, 6, 0]);
  expect(daysOfRun("Someday")).toEqual([]);
  const week = weekFromRows([{ days: "Tuesday", time: "closed" }, { days: "Wednesday to Friday", time: "6:30 am to 2 pm" }]);
  expect(week.map((span) => span?.close ?? null)).toEqual([null, null, null, 840, 840, 840, null]);
  expect([priceCents("$4.75"), priceCents("$11"), priceCents("$1,200.50"), priceCents("ask us")]).toEqual([475, 1100, 120050, 0]);
});

test("in try-it mode one phone number is the whole site's, and hours, a price, a photo and a list can be changed", async ({ page, browserName }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await webkitHeaders(page, browserName);
  await page.clock.install({ time: new Date("2026-12-14T10:00:00") });
  await page.goto("/demos/bakery?try-it");
  await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();

  await expect(page.locator('.nr-week [data-hl-f="/hours"]')).toHaveCount(1);
  await expect(page.locator('.nr-menu [data-hl-f="/sections/0/items/0/price"]')).toHaveCount(1);
  await expect(page.locator('.nr-hero [data-hl-f="/image"]')).toHaveCount(1);
  await expect(page.getByRole("button", { name: /^Add a question/ })).toHaveCount(1);

  const phones = page.locator('[data-demo] a[href^="tel:"]');
  await expect(phones).toHaveCount(4);
  await changeFooterPhone(page, page.locator('.nr-footer [data-hl-f="/phone"]'), isTouch(testInfo), "(714) 555-0199");
  await expect(phones).toHaveText(Array<string>(4).fill("(714) 555-0199"));
  await expect(page.locator("[data-demo]")).not.toContainText("555-0186");
});

test("the open-now line, today's row and the order form follow the hours and prices as the editor redraws them", async ({ page }) => {
  await open(page);
  // What the editor does when the owner saves new hours or a new price: the same elements, new children.
  await page.evaluate(() => {
    const list = document.querySelector(".nr-week dl")!;
    const rows = [["Monday to Sunday", "8 am to 11 am"]].map(([days, time]) => {
      const row = document.createElement("div");
      row.append(Object.assign(document.createElement("dt"), { textContent: days }), Object.assign(document.createElement("dd"), { textContent: time }));
      return row;
    });
    list.replaceChildren(...rows);
    document.querySelector("[data-item-price]")!.textContent = "$5.00";
  });
  await expect(page.locator(".nr-status")).toContainText("Open now, until 11 am");
  await expect(page.locator(".nr-week dl > div[data-today] dt")).toHaveText("Monday to Sunday");
  await expect(page.locator(".nr-order-card .nr-day", { hasText: "Tue" })).not.toContainText("closed");
  await page.getByRole("button", { name: "One more Morning bun" }).click();
  await expect(page.locator(".nr-order-card .nr-total")).toContainText("$5.00");
});
