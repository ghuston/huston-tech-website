import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { activate, assets, axeClean, expectNoWrites, isTouch, openSheet, ownerSession, tile, watch, webkitHeaders } from "./edit-sheet-support";

// This site's Home: the two doors (their words are fields of the block, tapped as Text; the cards carry no link of their own) and the
// showcase (two films that load nothing until Play, and stills with captions under reduced motion).
const home: { blocks: { type: string; content: { heading?: string; films?: { which: string; label: string }[]; steps?: { link: { label: string; href: string } }[] } }[] } = JSON.parse(readFileSync("src/content/pages/home.json", "utf8"));
const showcase = home.blocks.find((block) => block.type === "try-showcase")!.content;
const FILM_FILES = /\/showcase\/(phone|computer)\/(film\.(mp4|webm)|captions\.vtt|step-\d+\.webp)$/;

test.describe("the Home doors in the demo, at 390 wide", () => {
  test.beforeEach(async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
  });

  const doorPart = (page: Page, pointer: string) => page.locator(`[data-block="home-doors"] [data-hl-f="${pointer}"]`).first();

  test("a door's name and line are Text, its button is a button, and the card's link is offered; no field mark wraps the card", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const seen = watch(page);
    await page.goto("/?try-it");
    await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
    for (const [pointer, label] of [
      ["/doors/0/name", /^Headline$/],
      ["/doors/0/line", /^Paragraph$/],
      ["/doors/1/name", /^Headline$/],
    ] as const) {
      const dlg = await openSheet(page, doorPart(page, pointer), touch, label);
      await expect(tile(dlg, "Text")).toBeVisible();
      // The card's own link is one of the other things under the finger.
      await expect(dlg.getByText("Something else here?")).toBeVisible();
      await expect(dlg.getByRole("button", { name: "This card's link", exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dlg).toBeHidden();
    }
    const button = await openSheet(page, doorPart(page, "/doors/0/button"), touch);
    await expect(button.getByRole("button", { name: /^(Text|Button)$/ })).toBeVisible();
    await axeClean(page);
    // The card itself holds no field mark, and its link (the button's) holds no field mark on the link: only the words inside are fields.
    const marked = await page.locator('[data-block="home-doors"] .hl-leaf, [data-block="home-doors"] .hl-leaf > a').evaluateAll((nodes) => nodes.map((node) => node.hasAttribute("data-hl-f")));
    expect(marked.every((mark) => !mark)).toBe(true);
    expectNoWrites(seen);
  });
});

test.describe("the Home doors for the signed-in owner, at 390 wide", () => {
  test("a door's heading and line are Text, and the card's link is offered in Something else here?", async ({ page, context, browserName }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.setViewportSize({ width: 390, height: 844 });
    await ownerSession(page, context, browserName, undefined, { assets });
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Edit mode" }).getByText("No unpublished changes")).toBeVisible();
    for (const [pointer, label] of [
      ["/doors/0/name", /^Headline$/],
      ["/doors/0/line", /^Paragraph$/],
    ] as const) {
      const dlg = await openSheet(page, page.locator(`[data-block="home-doors"] [data-hl-f="${pointer}"]`).first(), touch, label);
      await expect(tile(dlg, "Text")).toBeVisible();
      await expect(dlg.getByRole("button", { name: "This card's link", exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dlg).toBeHidden();
    }
  });
});

test.describe("the Home showcase", () => {
  test("two films, the phone first, each with a poster, and the words from the page file", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: showcase.heading! })).toBeVisible();
    const films = page.locator("video");
    await expect(films).toHaveCount(2);
    const labels = await page.locator('[data-block="try-showcase"] h3').allInnerTexts();
    expect(labels).toEqual(showcase.films!.map((film) => film.label));
    for (const film of await films.all()) {
      await expect(film).toHaveAttribute("preload", "none");
      await expect(film).not.toHaveAttribute("autoplay", /.*/);
      await expect(film).not.toHaveAttribute("loop", /.*/);
      await expect(film).toHaveAttribute("poster", /\/showcase\/(phone|computer)\/poster\.jpg$/);
      await expect(film).toHaveAttribute("playsinline", "");
    }
    for (const step of showcase.steps!) await expect(page.getByRole("link", { name: step.link.label, exact: true })).toHaveAttribute("href", step.link.href);
  });

  test.describe("with motion allowed", () => {
    test.use({ reducedMotion: "no-preference" });

    test("no film file loads before Play, and Play starts that film's file with its caption line", async ({ page }) => {
      const files: string[] = [];
      page.on("request", (request) => {
        if (FILM_FILES.test(new URL(request.url()).pathname)) files.push(new URL(request.url()).pathname);
      });
      await page.goto("/");
      const films = page.locator("video");
      await films.first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
      expect(files).toEqual([]);
      await expect(films.first()).toBeVisible();
      const caption = films.first().locator("xpath=following-sibling::p[@aria-hidden='true']");
      const first = (await caption.innerText()).trim();
      expect(first.length).toBeGreaterThan(0);

      await films.first().evaluate((video: HTMLVideoElement) => video.play());
      await expect.poll(() => files.some((file) => /\/showcase\/phone\/film\.(mp4|webm)$/.test(file))).toBe(true);
      await expect.poll(() => films.first().evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.5);
      // The second film has not been asked for.
      expect(files.some((file) => file.includes("/computer/"))).toBe(false);
      await expect.poll(() => files.some((file) => /\/phone\/captions\.vtt$/.test(file))).toBe(true);
      await films.first().evaluate((video: HTMLVideoElement) => video.pause());
    });

    test("the stills are not shown, and the films are", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("video").first()).toBeVisible();
      await expect(page.locator('[data-block="try-showcase"] figure').first()).toBeHidden();
    });
  });

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("each film is its still pictures with their captions, and no film is shown or loaded", async ({ page }) => {
      const files: string[] = [];
      page.on("request", (request) => {
        if (/\/showcase\/(phone|computer)\/film\./.test(request.url())) files.push(request.url());
      });
      await page.goto("/");
      const section = page.locator('[data-block="try-showcase"]');
      await section.scrollIntoViewIfNeeded();
      await expect(section.locator("video").first()).toBeHidden();
      const figures = section.locator("figure");
      expect(await figures.count()).toBeGreaterThanOrEqual(2 * 8);
      for (const figure of await figures.all()) {
        const caption = (await figure.locator("figcaption").innerText()).trim();
        expect(caption.length).toBeGreaterThan(0);
        expect(((await figure.locator("img").getAttribute("alt")) ?? "").length).toBeGreaterThan(caption.length);
      }
      expect(files).toEqual([]);
      await axeClean(page);
    });
  });
});

test.describe("the showcase steps open the demo at the right place", () => {
  test.beforeEach(async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
  });

  for (const [index, screen] of [[0, "Text"], [1, "Style"]] as const) {
    test(`step ${index + 1} opens the ${screen} screen`, async ({ page }, testInfo) => {
      const touch = isTouch(testInfo);
      await page.goto("/");
      const link = page.getByRole("link", { name: showcase.steps![index]!.link.label, exact: true });
      await link.scrollIntoViewIfNeeded();
      await activate(page, link, touch);
      await expect(page.getByRole("dialog", { name: screen })).toBeVisible({ timeout: 15_000 });
    });
  }

  test("step 3 runs a sample ask: the page scrolls to its target and shows the change from the bottom of the page", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/");
    const link = page.getByRole("link", { name: showcase.steps![2]!.link.label, exact: true });
    await link.scrollIntoViewIfNeeded();
    await activate(page, link, touch);
    await expect(page.getByText(/^Changed: /)).toBeVisible({ timeout: 15_000 });
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("1 change, only in this tab")).toBeVisible();
  });
});
