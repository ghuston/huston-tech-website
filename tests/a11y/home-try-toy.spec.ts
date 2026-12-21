import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { axeClean, expectNoWrites, watch } from "./edit-sheet-support";

// Home's first screen: the drawn phone's text field is a real input, and what a visitor types is drawn on the phone's page
// as they type (src/components/hl/TryToy.tsx). A toy: nothing is saved or sent, and a reload puts the words back.
type Picture = { ariaLabel: string; typed: string; inputLabel: string };
const home: { blocks: { type: string; content: { picture?: Picture } }[] } = JSON.parse(readFileSync("src/content/pages/home.json", "utf8"));
const picture = home.blocks.find((block) => block.type === "home-hero")!.content.picture!;
const TYPED = "Closed Mondays, open 7 to 3";
const LONG = "Open every day of the week from seven in the morning";
const CAP = 32;

test.describe("the typing phone on Home", () => {
  for (const width of [390, 1440]) {
    test(`typing in the drawn phone's field changes the line on its page, at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const field = page.getByRole("textbox", { name: picture.inputLabel, exact: true });
      const line = page.locator(".hl-try-page [data-try-line]");
      await expect(page.getByRole("img", { name: picture.ariaLabel, exact: true })).toBeVisible();
      await expect(field).toHaveValue(picture.typed);
      await expect(line).toHaveText(picture.typed);
      // Read-only in the server HTML; the toy takes over once its script has loaded.
      await expect(field).toBeEditable();

      const box = await field.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeGreaterThanOrEqual(44);

      const seen = watch(page);
      await field.fill("");
      await field.pressSequentially(TYPED);
      await expect(line).toHaveText(TYPED);
      await expect(field).toHaveValue(TYPED);
      // The focus ring is drawn on the field's drawn box.
      const ring = await page.locator(".hl-try-input").evaluate((node) => getComputedStyle(node).outlineStyle);
      expect(ring).toBe("solid");

      // A short cap: the line stops at 32 characters, on the page too.
      await field.fill("");
      await field.pressSequentially(LONG);
      await expect(field).toHaveValue(LONG.slice(0, CAP));
      await expect(line).toHaveText(LONG.slice(0, CAP));
      // Nothing is sent while typing: no write, nothing to the Worker, and the typed words in no address. (A photo further down
      // the page may load meanwhile: that is a plain GET of a site file.)
      expectNoWrites(seen);
      expect(seen.map((request) => request.url()).filter((url) => new URL(url).pathname.startsWith("/api/") || url.includes("Closed"))).toEqual([]);

      await axeClean(page);
      await page.reload();
      await expect(field).toHaveValue(picture.typed);
      await expect(line).toHaveText(picture.typed);
    });
  }

  test("without JavaScript the picture is the resting one and the field cannot be typed in", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto("/");
    const field = page.getByRole("textbox", { name: picture.inputLabel, exact: true });
    await expect(field).toHaveValue(picture.typed);
    await expect(field).not.toBeEditable();
    await expect(page.locator(".hl-try-page [data-try-line]")).toHaveText(picture.typed);
    await context.close();
  });
});
