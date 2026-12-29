import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { activate, assets, axeClean, expectNoWrites, isTouch, openMore, ownerSession, typingBox, watch, webkitHeaders } from "./edit-sheet-support";

// This site's Home: the two doors (their words are fields of the block, typed in place on a tap; the cards carry no link of their own) and the
// showcase (one film, asked for only near the screen; its poster and Play under reduced motion). The owner may take either part out or hide it: its
// tests then have nothing to look at.
const home: { blocks: { type: string; hidden?: boolean; content: { heading?: string; filmLabel?: string; posterAlt?: string; playLabel?: string; pauseLabel?: string; againLabel?: string; soundLabel?: string; readLabel?: string; buttons?: { action: { label: string; href: string } }[]; steps?: { link: { label: string; href: string } }[] } }[] } = JSON.parse(readFileSync("src/content/pages/home.json", "utf8"));
const shown = (type: string) => home.blocks.find((block) => block.type === type && block.hidden !== true)?.content;
const showcase = shown("try-showcase") ?? {};
const needs = (type: string): void => test.skip(shown(type) === undefined, `Home does not show its ${type} part`);
const film: { moments: { words: string; shows: string }[] } = JSON.parse(readFileSync("src/content/showcase-film.json", "utf8"));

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

/** A film of about a second and a half with a tone, drawn and recorded by the test's own browser: the tests need no film file, and do not wait for the real one. */
async function smallFilm(page: Page): Promise<Buffer> {
  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 36;
    const pen = canvas.getContext("2d")!;
    const audio = new AudioContext();
    const tone = audio.createOscillator();
    const out = audio.createMediaStreamDestination();
    tone.connect(out);
    tone.start();
    const recorder = new MediaRecorder(new MediaStream([...canvas.captureStream(20).getTracks(), ...out.stream.getTracks()]), { mimeType: "video/webm" });
    const parts: Blob[] = [];
    recorder.ondataavailable = ({ data }) => parts.push(data);
    const done = new Promise((resolve) => (recorder.onstop = resolve));
    recorder.start();
    for (let step = 0; step < 30; step += 1) {
      pen.fillStyle = step % 2 ? "#2b6455" : "#ffffff";
      pen.fillRect(0, 0, 64, 36);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    recorder.stop();
    await done;
    return [...new Uint8Array(await new Blob(parts).arrayBuffer())];
  });
  return Buffer.from(bytes);
}

/** Answers every request for a film with the small one and for a poster with a drawing, and keeps the names asked for. */
async function withFilm(page: Page): Promise<string[]> {
  await page.goto("/404-for-the-small-film");
  const body = await smallFilm(page);
  const asked: string[] = [];
  await page.route("**/showcase/film/*", async (route) => {
    const name = new URL(route.request().url()).pathname.split("/").pop()!;
    if (name.endsWith(".webp")) return route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="9"><rect width="16" height="9" fill="#2b6455"/></svg>' });
    asked.push(name);
    await route.fulfill({ contentType: "video/webm", body });
  });
  return asked;
}

test.describe("the Home showcase", () => {
  needs("try-showcase");
  test.skip(({ browserName }) => browserName !== "chromium", "the small film is recorded by Chromium");
  const section = (page: Page) => page.locator('[data-block="try-showcase"]');
  const button = (page: Page, name: string) => section(page).getByRole("button", { name, exact: true });
  const time = (page: Page) => section(page).locator("video").evaluate((video: HTMLVideoElement) => video.currentTime);
  const paused = (page: Page) => section(page).locator("video").evaluate((video: HTMLVideoElement) => video.paused);
  /** Brings the player to the middle of the screen. */
  const reach = (page: Page) => section(page).locator("picture img").evaluate((node) => node.parentElement!.parentElement!.parentElement!.scrollIntoView({ block: "center", behavior: "instant" }));

  test("the poster, the button to try it right under the film, the steps, and what the film shows as text", async ({ page }) => {
    await withFilm(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: showcase.heading! })).toBeVisible();
    await expect(section(page).getByRole("img", { name: showcase.posterAlt!, exact: true })).toBeVisible();
    const [tryIt] = showcase.buttons!;
    const link = section(page).getByRole("link", { name: tryIt!.action.label, exact: true });
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("href", tryIt!.action.href);
    const under = (await link.boundingBox())!.y;
    const end = await section(page).locator("picture img").evaluate((node) => node.getBoundingClientRect().bottom);
    expect(under).toBeGreaterThanOrEqual(end);
    expect(under - end).toBeLessThan(60);
    for (const step of showcase.steps!) await expect(page.getByRole("link", { name: step.link.label, exact: true })).toHaveAttribute("href", step.link.href);
    const read = section(page).locator("details");
    await expect(read.locator("li").first()).toBeHidden();
    await read.locator("summary", { hasText: showcase.readLabel! }).click();
    expect(await read.locator("li").allInnerTexts()).toEqual(film.moments.map(({ words, shows }) => `${words} ${shows}`));
    await axeClean(page);
  });

  test.describe("with motion allowed", () => {
    test.use({ reducedMotion: "no-preference" });

    for (const [cut, size] of [
      ["tall", { width: 390, height: 844 }],
      ["wide", { width: 1280, height: 800 }],
    ] as const) {
      test(`the ${cut} cut at ${size.width} wide: nothing before it is near, then it plays once without sound, and nothing moves`, async ({ page }) => {
        const asked = await withFilm(page);
        await page.setViewportSize(size);
        await page.addInitScript(() => {
          const kept = window as Window & { __moved?: number };
          kept.__moved = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) kept.__moved! += (entry as PerformanceEntry & { value: number }).value;
          }).observe({ type: "layout-shift", buffered: true });
        });
        await page.goto("/");
        await page.waitForTimeout(1000);
        expect(asked).toEqual([]);
        await expect(section(page).locator("video")).toHaveCount(0);
        await reach(page);
        await expect(button(page, showcase.pauseLabel!)).toBeVisible();
        const video = section(page).locator("video");
        await expect(video).toHaveAttribute("aria-label", showcase.filmLabel!);
        await expect(video).toHaveAttribute("playsinline", "");
        await expect(video).not.toHaveAttribute("loop", /.*/);
        expect(await video.evaluate((node: HTMLVideoElement) => node.muted)).toBe(true);
        // It plays once and rests on its end, with a way to see it again.
        await expect(button(page, showcase.againLabel!)).toBeVisible();
        const end = await time(page);
        expect(end).toBeGreaterThan(1);
        await page.waitForTimeout(400);
        expect(await time(page)).toBe(end);
        await expect(section(page).getByRole("img", { name: showcase.posterAlt!, exact: true })).toBeHidden();
        // Again loads the film anew: the live site sends a film whole, never a part, and Chrome cannot go back to what it has dropped.
        const anew = video.evaluate((node: HTMLVideoElement) => new Promise<boolean>((done) => node.addEventListener("emptied", () => done(true), { once: true })));
        await button(page, showcase.againLabel!).click();
        expect(await anew).toBe(true);
        await expect.poll(() => time(page)).toBeLessThan(end);
        await expect(button(page, showcase.pauseLabel!)).toBeVisible();
        // Only this screen's cut was asked for, and no part of the page has moved.
        expect([...new Set(asked.map((name) => name.split(".")[0]))]).toEqual([`film-${cut}`]);
        expect(await page.evaluate(() => (window as Window & { __moved?: number }).__moved)).toBeLessThan(0.01);
        // Last, because the scan scrolls the page, and a film out of view waits.
        await axeClean(page);
      });
    }

    test("Pause stops it for good; Sound on is a pressed button and starts the film from the beginning", async ({ page }) => {
      await withFilm(page);
      await page.goto("/");
      await reach(page);
      await button(page, showcase.pauseLabel!).click();
      await expect(button(page, showcase.playLabel!)).toBeVisible();
      expect(await paused(page)).toBe(true);
      // Leaving and coming back starts nothing the visitor has stopped.
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(200);
      await reach(page);
      await page.waitForTimeout(400);
      expect(await paused(page)).toBe(true);
      const sound = button(page, showcase.soundLabel!);
      await expect(sound).toHaveAttribute("aria-pressed", "false");
      const before = await time(page);
      const from = section(page).locator("video").evaluate((video: HTMLVideoElement) => new Promise<number>((done) => video.addEventListener("loadeddata", () => done(video.currentTime), { once: true })));
      await sound.focus();
      await page.keyboard.press("Enter");
      expect(await from).toBeLessThanOrEqual(before);
      expect(await from).toBeLessThan(0.1);
      await expect(sound).toHaveAttribute("aria-pressed", "true");
      expect(await section(page).locator("video").evaluate((video: HTMLVideoElement) => video.muted)).toBe(false);
      await expect(button(page, showcase.pauseLabel!)).toBeVisible();
      await sound.click();
      await expect(sound).toHaveAttribute("aria-pressed", "false");
      expect(await section(page).locator("video").evaluate((video: HTMLVideoElement) => video.muted)).toBe(true);
    });

    test("a visitor who saves data gets the poster and Play", async ({ page }) => {
      const asked = await withFilm(page);
      await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
      await page.goto("/");
      await reach(page);
      await page.waitForTimeout(800);
      expect(asked).toEqual([]);
      await expect(button(page, showcase.playLabel!)).toBeVisible();
    });
  });

  test("with reduced motion it stays the poster until Play is pressed", async ({ page }) => {
    const asked = await withFilm(page);
    await page.goto("/");
    await reach(page);
    await page.waitForTimeout(800);
    expect(asked).toEqual([]);
    await expect(section(page).getByRole("img", { name: showcase.posterAlt!, exact: true })).toBeVisible();
    await button(page, showcase.playLabel!).click();
    await expect(button(page, showcase.pauseLabel!)).toBeVisible();
    expect(asked.length).toBeGreaterThan(0);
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
