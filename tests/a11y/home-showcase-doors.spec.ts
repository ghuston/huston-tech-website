import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { activate, assets, axeClean, expectNoWrites, isTouch, openMore, ownerSession, typingBox, watch, webkitHeaders } from "./edit-sheet-support";

// This site's Home: the two doors (their words are fields of the block, typed in place on a tap; the cards carry no link of their own) and the
// showcase (two videos that load nothing until Play, and stills under reduced motion). The owner may take either part out or hide it: its
// tests then have nothing to look at.
const home: { blocks: { type: string; hidden?: boolean; content: { heading?: string; videos?: { which: string; videoLabel: string }[]; steps?: { link: { label: string; href: string } }[] } }[] } = JSON.parse(readFileSync("src/content/pages/home.json", "utf8"));
const shown = (type: string) => home.blocks.find((block) => block.type === type && block.hidden !== true)?.content;
const showcase = shown("try-showcase") ?? {};
const needs = (type: string): void => test.skip(shown(type) === undefined, `Home does not show its ${type} part`);
// What the recorder types into the headline (src/content/showcase-script.json); the text version under the videos repeats it.
const script: { beats: { action: string; cards: string[]; typed?: string }[] } = JSON.parse(readFileSync("src/content/showcase-script.json", "utf8"));
const headlineBeat = script.beats.find((beat) => beat.action === "headline")!;
const VIDEO_FILES = /\/showcase\/(phone|computer)\/(video\.(mp4|webm)|beat-\d+\.webp)$/;

test.describe("the Home doors in the demo, at 390 wide", () => {
  needs("home-doors");
  test.beforeEach(async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
  });

  const doorPart = (page: Page, pointer: string) => page.locator(`[data-block="home-doors"] [data-hl-f="${pointer}"]`).first();

  test("a door's name, line and button are words of their own, and the card's link is offered; no field mark wraps the card", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const seen = watch(page);
    await page.goto("/?try-it");
    await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
    for (const [pointer, label] of [
      ["/doors/0/name", "Name"],
      ["/doors/0/line", "Description"],
      ["/doors/1/name", "Name"],
    ] as const) {
      const more = await openMore(page, doorPart(page, pointer), touch, label);
      // The card's own link is one of the other things under the finger.
      await expect(more.getByText("Something else here?")).toBeVisible();
      await expect(more.getByRole("button", { name: "This card's link", exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(more).toBeHidden();
    }
    const button = await openMore(page, doorPart(page, "/doors/0/button"), touch, "Button");
    await expect(button.getByRole("button", { name: "This link", exact: true })).toBeVisible();
    await axeClean(page);
    // The card itself holds no field mark, and its link (the button's) holds no field mark on the link: only the words inside are fields.
    const marked = await page.locator('[data-block="home-doors"] .hl-leaf, [data-block="home-doors"] .hl-leaf > a').evaluateAll((nodes) => nodes.map((node) => node.hasAttribute("data-hl-f")));
    expect(marked.every((mark) => !mark)).toBe(true);
    expectNoWrites(seen);
  });
});

test.describe("the Home doors for the signed-in owner, at 390 wide", () => {
  needs("home-doors");
  test("a door's name and line are words to type, and the card's link is offered in Something else here?", async ({ page, context, browserName }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.setViewportSize({ width: 390, height: 844 });
    await ownerSession(page, context, browserName, undefined, { assets });
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Edit mode" }).getByText("No changes yet")).toBeVisible();
    for (const [pointer, label] of [
      ["/doors/0/name", "Name"],
      ["/doors/0/line", "Description"],
    ] as const) {
      const more = await openMore(page, page.locator(`[data-block="home-doors"] [data-hl-f="${pointer}"]`).first(), touch, label);
      await expect(more.getByRole("button", { name: "This card's link", exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(more).toBeHidden();
    }
  });
});

test.describe("the Home showcase", () => {
  needs("try-showcase");
  test("two videos in one sliding row, the phone first, each with a poster, and the words from the page file", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: showcase.heading! })).toBeVisible();
    const videos = page.locator("video");
    await expect(videos).toHaveCount(2);
    await expect(videos.first()).toHaveAttribute("aria-label", showcase.videos![0]!.videoLabel);
    for (const video of await videos.all()) {
      await expect(video).toHaveAttribute("preload", "none");
      await expect(video).not.toHaveAttribute("autoplay", /.*/);
      await expect(video).not.toHaveAttribute("loop", /.*/);
      await expect(video).toHaveAttribute("poster", /\/showcase\/(phone|computer)\/poster\.jpg$/);
      await expect(video).toHaveAttribute("playsinline", "");
      await expect(video.locator("track")).toHaveCount(0);
    }
    for (const step of showcase.steps!) await expect(page.getByRole("link", { name: step.link.label, exact: true })).toHaveAttribute("href", step.link.href);
  });

  test("the words are a text version under the row, from the showcase script", async ({ page }) => {
    await page.goto("/");
    const details = page.locator('[data-block="try-showcase"] details');
    await details.locator("summary").click();
    const items = await details.locator("li").allInnerTexts();
    expect(items).toContain("Your website. Edited from your phone.");
    expect(items).toContain("Your website. Edited from your computer.");
    expect(items).toContain(`${headlineBeat.cards.join(" ")} Typed: ${headlineBeat.typed}`);
  });

  test.describe("with motion allowed", () => {
    test.use({ reducedMotion: "no-preference" });

    test("no video file loads before Play, and Play starts that video's file", async ({ page }) => {
      const files: string[] = [];
      page.on("request", (request) => {
        if (VIDEO_FILES.test(new URL(request.url()).pathname)) files.push(new URL(request.url()).pathname);
      });
      await page.goto("/");
      const videos = page.locator("video");
      await videos.first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
      expect(files).toEqual([]);
      await expect(videos.first()).toBeVisible();
      await videos.first().evaluate((video: HTMLVideoElement) => video.play());
      await expect.poll(() => files.some((file) => /\/showcase\/phone\/video\.(mp4|webm)$/.test(file))).toBe(true);
      await expect.poll(() => videos.first().evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.5);
      // The second video has not been asked for.
      expect(files.some((file) => file.includes("/computer/"))).toBe(false);
      await videos.first().evaluate((video: HTMLVideoElement) => video.pause());
    });

    test("the stills are not shown, and the videos are", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("video").first()).toBeVisible();
      await expect(page.locator('[data-block="try-showcase"] img').first()).toBeHidden();
    });
  });

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("each video is its still pictures with their words as alt text, and no video is shown or loaded", async ({ page }) => {
      const files: string[] = [];
      page.on("request", (request) => {
        if (/\/showcase\/(phone|computer)\/video\./.test(request.url())) files.push(request.url());
      });
      await page.goto("/");
      const section = page.locator('[data-block="try-showcase"]');
      await section.scrollIntoViewIfNeeded();
      await expect(section.locator("video").first()).toBeHidden();
      const images = section.locator("img");
      expect(await images.count()).toBe(2 * 8);
      for (const image of await images.all()) expect(((await image.getAttribute("alt")) ?? "").length).toBeGreaterThan(20);
      expect(files).toEqual([]);
      await axeClean(page);
    });
  });
});

test.describe("the showcase steps open the demo at the right place", () => {
  needs("try-showcase");
  test.beforeEach(async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
  });

  test("step 1 has the page's headline ready to type", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/");
    const link = page.getByRole("link", { name: showcase.steps![0]!.link.label, exact: true });
    await link.scrollIntoViewIfNeeded();
    await activate(page, link, touch);
    await expect(page.locator("[contenteditable]")).toBeVisible({ timeout: 15_000 });
    await typingBox(page, touch);
    await expect(page.locator("dialog.sheet")).toBeHidden();
    // The words being typed are the headline's: the card names them, and the page's main heading is in sight.
    await expect(page.getByRole("dialog", { name: "Headline" }).or(page.locator('[contenteditable][aria-label="Headline"]')).first()).toBeVisible();
    await expect(page.locator("h1 [data-hl-f]").first()).toBeInViewport();
  });

  test("step 2 opens the Style screen", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/");
    const link = page.getByRole("link", { name: showcase.steps![1]!.link.label, exact: true });
    await link.scrollIntoViewIfNeeded();
    await activate(page, link, touch);
    await expect(page.getByRole("dialog", { name: "Style" })).toBeVisible({ timeout: 15_000 });
  });

  test("step 3 runs a sample ask: the page scrolls to its target and shows the change from the bottom of the page", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    await page.goto("/");
    const link = page.getByRole("link", { name: showcase.steps![2]!.link.label, exact: true });
    await link.scrollIntoViewIfNeeded();
    await activate(page, link, touch);
    await expect(page.getByText(/^Changed: /)).toBeVisible({ timeout: 15_000 });
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("1 change", { exact: true })).toBeVisible();
  });
});
