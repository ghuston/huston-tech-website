import { expect, test } from "@playwright/test";
import { activate, openAsk, sheet } from "./edit-sheet-support";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
for (const path of ["/", "/demos/bakery", "/demos/workshops", "/demos/fitness", "/demos/therapy", "/demos/engineering", "/demos/home-services"]) {
  test(path, async ({ page }) => {
    for (const key of ["sample-named", "sample-hide"]) {
      await page.goto(`${path}?try-it`);
      await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
      const dlg = await openAsk(page, page.locator("main h1 [data-hl-f], main h1[data-hl-f]").first(), true);
      console.log("PEEK", path, JSON.stringify(await dlg.locator("[data-sample]").allInnerTexts()));
      const chip = dlg.locator(`[data-act="${key}"]`);
      if ((await chip.count()) === 0) { console.log("PEEK", path, key, "not offered"); continue; }
      await activate(page, chip, true);
      console.log("PEEK", path, key, (await sheet(page).innerText()).replace(/\n+/g, " | "));
      const go = key === "sample-named" ? sheet(page).locator(".sayback button, [role=group] button").first() : sheet(page).getByRole("button", { name: "Do it", exact: true });
      await activate(page, go, true);
      await page.waitForTimeout(2500);
      console.log("PEEK", path, key, "after:", (await page.locator("body").evaluate(() => [...document.querySelectorAll("[role=status],[aria-live]")].map((n) => n.textContent).filter(Boolean).join(" / "))).slice(0, 300), "| bar:", (await page.getByRole("region", { name: "Edit mode demo" }).innerText()).replace(/\n+/g, " "));
    }
  });
}
