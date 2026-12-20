import { expect, test, type Page } from "@playwright/test";
import { activate, isTouch, openScreen, sheet, webkitHeaders } from "./edit-sheet-support";

// A sample site (docs/demos.md) in try-it mode keeps its regions: the ribbon and the sample's header before <main>, its sections
// inside <main>, its footer after <main>. Edit mode lays the sections out in the draft's order when it starts and after every
// change; it once put every top and bottom section back to back, so the footer jumped up under the header.

/** The sample wrapper's children, in order: each section's block type, or "main" for <main>. */
async function regions(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const root = document.querySelector("[data-demo]");
    if (root === null) return [];
    return [...root.children].flatMap((n) => (n.tagName === "MAIN" ? ["main"] : n.hasAttribute("data-block") ? [n.getAttribute("data-block") ?? ""] : []));
  });
}

test.describe("a sample site in try-it mode, at 390 wide", () => {
  test.beforeEach(async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
  });

  test("the footer stays after <main>, also after a section moves", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/demos/fitness");
    const asBuilt = await regions(page);
    expect(asBuilt).toEqual(["demo-ribbon", "fitness-header", "main", "fitness-footer"]);

    await page.goto("/demos/fitness?try-it");
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("No changes yet")).toBeVisible();
    expect(await regions(page)).toEqual(asBuilt);

    // Move the second section of <main> down one place: the layout is drawn again, and the regions still hold.
    const second = page.locator("main#main > [data-block]").nth(1);
    const secondType = await second.getAttribute("data-block");
    const heading = second.locator("h2").first();
    await heading.scrollIntoViewIfNeeded();
    await activate(page, heading, touch);
    const dlg = sheet(page);
    await expect(dlg).toBeVisible();
    const rows = await openScreen(page, dlg, "Section", touch);
    await activate(page, rows.getByRole("button", { name: /^Move down/ }), touch);
    await expect(bar.getByText("1 change, only in this tab")).toBeVisible();
    await expect(page.locator("main#main > [data-block]").nth(2)).toHaveAttribute("data-block", secondType ?? "");
    expect(await regions(page)).toEqual(asBuilt);
  });
});
