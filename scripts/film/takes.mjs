/**
 * The takes: `node scripts/film/takes.mjs [name ...]` plays the owner in the real editor on the film set (set.mjs) and photographs every frame, 30 a
 * second, into out-film/takes/<name>/, with a log of every tap (beat and place). The page's clock is ours: each frame moves its timers, its
 * animations and its smooth scrolling on by one thirtieth of a second, so a tap lands on the frame of its beat in every run
 * (some frames of a second run differ a little, where the page waits for its own work).
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { startPreviewServer } from "../preview.mjs";
import { CHROME, OUT } from "./render.mjs";
import { kept } from "./kept.mjs";
import { makeOwner, routeOwner, sameRequest } from "./rig.mjs";
import { SET, build, ready } from "./set.mjs";
import { FPS, OFFERS, SAID, at, saidAt, words } from "./timeline.mjs";

const frameOf = (beat) => Math.round(at(beat) * FPS);
/** A phone's page as its browser shows it, between the address bar and the buttons. */
const PHONE = { size: { width: 390, height: 640 }, scale: 3, touch: true };
const DESK = { size: { width: 1024, height: 660 }, scale: 2, touch: false };
/** The tall cut's computer window: narrow, so its words are large enough to read on a phone. */
const SLIM = { size: { width: 500, height: 565 }, scale: 2.4, touch: false };
/** The visitor's window the undone page is seen in: as small as the header still writes its menu out, so its words are larger. */
const HOME = { size: { width: 820, height: 528 }, scale: 2.5, touch: false };
const NEW_HEADLINE = ["every morning", "all day long"];

/** Runs in the page before its own scripts: animations and smooth scrolling go by our clock, and speech comes from the take. */
function stage() {
  const seen = new WeakMap();
  const roots = () => [document, ...[...document.querySelectorAll("*")].map((node) => node.shadowRoot).filter(Boolean)];
  window.__step = (ms) => {
    for (const root of roots()) {
      for (const animation of root.getAnimations()) {
        const from = seen.get(animation) ?? 0;
        if (animation.playState === "finished") continue;
        if (!seen.has(animation)) animation.pause();
        const next = from + ms;
        seen.set(animation, next);
        if (next >= animation.effect.getComputedTiming().endTime) animation.finish();
        else animation.currentTime = next;
      }
    }
  };
  const ease = (by) => (by < 0.5 ? 4 * by ** 3 : 1 - (-2 * by + 2) ** 3 / 2);
  const glide = (moves) => {
    const start = performance.now();
    const tick = () => {
      const by = Math.min(1, (performance.now() - start) / 520);
      for (const [node, from, to] of moves) node.scrollTop = from + (to - from) * ease(by);
      if (by < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const smooth = (jump) => {
    const nodes = [document.scrollingElement, ...roots().flatMap((root) => [...root.querySelectorAll("*")].filter((node) => node.scrollHeight > node.clientHeight + 1))];
    const before = nodes.map((node) => node.scrollTop);
    jump();
    const moves = nodes.map((node, step) => [node, before[step], node.scrollTop]).filter(([, from, to]) => from !== to);
    for (const [node, from] of moves) node.scrollTop = from;
    glide(moves);
  };
  for (const [owner, name] of [[Element.prototype, "scrollIntoView"], [Element.prototype, "scrollTo"], [Element.prototype, "scrollBy"], [window, "scrollTo"], [window, "scrollBy"]]) {
    const real = owner[name];
    owner[name] = function (...args) {
      const options = args[0];
      if (options && typeof options === "object" && options.behavior === "smooth") smooth(() => real.call(this, { ...options, behavior: "instant" }));
      else real.apply(this, args);
    };
  }
  // The browser's speech service, which a test browser has none of: the take says the words, the editor hears them as it would from the service.
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() {
      window.__hears = this;
    }
    stop() {
      window.__hears = null;
      this.onend?.();
    }
    abort() {
      window.__hears = null;
    }
  };
}

/** The owner here has changed things before, so the editor's first-visit hint has been seen: the editor keeps that itself, under this name. */
async function openTake({ state, view, now, rig: options = {}, page: path = "/film-said" }) {
  const server = await startPreviewServer({ outDir: join(SET, "out"), port: 0, host: "127.0.0.1" });
  const base = `http://127.0.0.1:${server.port}`;
  const browser = await chromium.launch({ executablePath: CHROME });
  const context = await browser.newContext({ viewport: view.size, deviceScaleFactor: view.scale, hasTouch: view.touch, isMobile: view.touch, locale: "en-US", timezoneId: "America/Los_Angeles" });
  await context.addCookies([{ name: "hl_edit", value: "1", url: base }]);
  const page = await context.newPage();
  page.on("pageerror", (error) => console.error(`page: ${error.message}`));
  await page.clock.install({ time: new Date(now) });
  await page.addInitScript(stage);
  await page.addInitScript(() => window.localStorage.setItem("hl-edit-hint", "1"));
  const owner = await makeOwner(state, { now, ...options });
  const gates = new Map();
  const pending = await routeOwner(page, owner, { upload: options.upload, gate: (name) => gates.get(name)?.wait ?? null });
  const shown = { path };
  await page.route(`${base}/`, async (route) => {
    if (shown.path === "/film-said") return route.continue();
    await route.fulfill({ response: await route.fetch({ url: base + shown.path }) });
  });
  // The page the ask makes: the site has none until it is published, and answers with its 404 page, on which the editor draws the draft.
  await page.route(`${base}/catering`, async (route) => (shown.catering ? route.fulfill({ response: await route.fetch({ url: `${base}/film-catering` }) }) : route.continue()));
  await page.goto(`${base}/`);
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  await page.getByRole("region", { name: "Edit mode" }).waitFor();
  await page.waitForTimeout(900);
  const hold = (name) => {
    let open;
    gates.set(name, { wait: new Promise((done) => (open = done)) });
    return () => (gates.delete(name), open());
  };
  return { page, base, browser, rig: owner.rig, pending, hold, shown, close: async () => (await browser.close(), server.close()) };
}

const bar = (page) => page.getByRole("region", { name: /^Edit mode/ });
const sheet = (page) => page.locator("dialog[open]");
const topOf = (page, selector, gap = 0) => page.locator(selector).first().evaluate((node, by) => window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - by, behavior: "instant" }), gap);

/** Photographs a take from one beat to another. `cues` are [beat, what to do]; `slow` are beats where the page needs real time for its own work. */
async function roll(name, take, view, from, to, cues, slow = []) {
  const { page, pending } = take;
  const folder = join(OUT, "takes", name);
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  const first = frameOf(from);
  const frames = frameOf(to) - first;
  const taps = [];
  const reads = [];
  const list = cues.flatMap(([beat, act]) => {
    const cue = { beat, act, frame: frameOf(beat) };
    // A button shows that it is pressed for four frames before it lets go: the editor's own pressed look (its `button:active` rule).
    return act.presses ? [{ beat, act: ({ page: on }) => act.presses(on).evaluate((node) => Object.assign(node.style, { transform: "scale(.97)", filter: "brightness(.92)" })), frame: cue.frame - 4 }, cue] : [cue];
  });
  list.sort((a, b) => a.frame - b.frame);
  const tap = async (beat, locator, spot) => {
    await locator.evaluate((node) => Object.assign(node.style, { transform: "", filter: "" }));
    const box = await locator.boundingBox();
    // On a button the fingertip lands low and to the right, so its words can be read; on a picture or words, in the middle.
    const place = spot === "middle" ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : { x: box.x + box.width - Math.min(box.width * 0.16, 22), y: box.y + box.height * 0.8 };
    if (view.touch) await page.touchscreen.tap(place.x, place.y);
    else await page.mouse.click(place.x, place.y);
    taps.push({ beat, ...place });
  };
  /** The pointer only rests there: the site's own look for a link under it. */
  const hover = async (beat, locator) => {
    const box = await locator.boundingBox();
    const place = { x: box.x + box.width * 0.7, y: box.y + box.height * 0.72 };
    await page.mouse.move(place.x, place.y);
    taps.push({ beat, ...place, hover: true });
  };
  /** Notes how large words on the screen are and where they stand, for check.mjs to hold against the frame. */
  const read = async (beat, what, locator) => {
    const found = await locator.first().evaluate((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = node.tagName === "TEXTAREA" ? node.getBoundingClientRect() : range.getBoundingClientRect();
      return { size: Number.parseFloat(getComputedStyle(node).fontSize), x: box.x, y: box.y, w: box.width, h: box.height };
    });
    reads.push({ beat, what, ...found });
  };
  await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 2000));
  await page.evaluate(() => window.__step(5000));
  let clock = 0;
  for (let index = 0; index < frames; index += 1) {
    const due = list.filter((cue) => cue.frame === first + index);
    for (const cue of due) await cue.act({ page, tap: (locator, spot) => tap(cue.beat, locator, spot), hover: (locator) => hover(cue.beat, locator), read: (what, locator) => read(cue.beat, what, locator) });
    const next = Math.round(((index + 1) * 1000) / FPS);
    await page.clock.runFor(next - clock);
    await page.evaluate((ms) => window.__step(ms), next - clock);
    clock = next;
    const wait = due.length > 0 || pending() > 0 || slow.some(([a, b]) => first + index >= frameOf(a) && first + index < frameOf(b));
    if (wait) {
      for (let tries = 0; pending() > 0 && tries < 400; tries += 1) await page.waitForTimeout(10);
      await page.waitForTimeout(slow.length && due.length === 0 ? 120 : 60);
      await page.evaluate(() => Promise.all([...document.images].filter((img) => img.src && !img.complete && img.getBoundingClientRect().bottom > 0 && img.getBoundingClientRect().top < innerHeight).map((img) => img.decode().catch(() => null))));
    }
    await page.screenshot({ path: join(folder, `${String(index).padStart(5, "0")}.jpg`), type: "jpeg", quality: 93 });
  }
  writeFileSync(join(folder, "log.json"), JSON.stringify({ from, to, frames, ...view.size, touch: view.touch, taps, reads }, null, 1));
  console.log(`${name}: ${frames} frames, ${taps.length} taps`);
}

/** One cue a letter: takes `erase` away letter by letter, then types `text`. */
const typing = (from, to, text, erase = 0) => {
  const keys = [...Array.from({ length: erase }, () => "Backspace"), ...text];
  return keys.map((key, step) => [from + ((to - from) * step) / keys.length, async ({ page }) => page.keyboard.press(key === " " ? "Space" : key)]);
};

const ASKED = "2026-12-27T15:00:00.000Z";
const MONDAY = "2026-12-28T15:00:00.000Z";

/** A cue that presses a button and lets go on its beat. */
const press = (locate) => Object.assign(({ page, tap }) => tap(locate(page)), { presses: locate });
const named = (name) => (page) => page.getByRole("button", { name, exact: typeof name === "string" });
const inSheet = (name) => (page) => sheet(page).getByRole("button", { name, exact: typeof name === "string" });
const inBar = (name) => (page) => bar(page).getByRole("button", { name, exact: true });
const still = (page, path, clip) => page.screenshot({ path, type: "jpeg", quality: 93, ...(clip ? { clip } : {}) });
const scrollTo = (page, top) => page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), top);

/** A visitor's own browser on one of the set's published pages: no sign-in, no editor. */
async function visit(take, path, view, filmed = false) {
  const context = await take.browser.newContext({ viewport: view.size, deviceScaleFactor: view.scale, isMobile: view.touch, hasTouch: view.touch, locale: "en-US", timezoneId: "America/Los_Angeles", ...(filmed ? {} : { reducedMotion: "reduce" }) });
  const page = await context.newPage();
  if (filmed) {
    await page.clock.install({ time: new Date(ASKED) });
    await page.addInitScript(stage);
  }
  await page.goto(take.base + path);
  await page.waitForLoadState("networkidle");
  if (await page.getByRole("region", { name: /^Edit mode/ }).count()) throw new Error("A visitor sees the editor.");
  return page;
}
const folderOf = (name) => {
  const folder = join(OUT, "takes", name);
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  return folder;
};

const TAKES = {
  async say() {
    const take = await openTake({ state: "said", view: PHONE, now: ASKED, rig: { answers: ["31"] } });
    const { page } = take;
    if (kept[31].ask !== SAID) throw new Error("The spoken sentence is not the kept ask.");
    const answer = take.hold("/owner/edit/ask");
    const heard = words(SAID).map((_, step) => [saidAt(step), ({ page: on }) => on.evaluate((transcript) => window.__hears.onresult({ results: [[{ transcript }]] }), words(SAID).slice(0, step + 1).join(" "))]);
    await roll("say", take, PHONE, 1, 19, [
      [3.8, ({ read }) => read("Quick changes", inBar("Quick changes")(page))],
      [4, press(inBar("Quick changes"))],
      [5, press(named("Speak your ask"))],
      ...heard,
      [14.6, ({ read }) => read("the sentence in the ask box", page.getByRole("textbox"))],
      [14.65, ({ read }) => read("Ask AI", named("Ask AI")(page))],
      [14.75, () => page.evaluate(() => window.__hears.stop())],
      [15, press(named("Ask AI"))],
      [16, () => answer()],
      [17.4, ({ read }) => read("what will change", sheet(page).getByText("a different closing time"))],
      [17.45, ({ read }) => read("the question", sheet(page).getByText("What time do you close"))],
      [17.5, ({ read }) => read("2:00 pm", inSheet(/^2:00 pm/)(page))],
      [18, press(inSheet(/^2:00 pm/))],
    ]);
    await sameRequest(take.rig, "31");
    await take.close();
  },

  /** Beats 19 to 24: the three places of the page the one ask changes: before it, in the editor after it, and as a visitor sees them once published. */
  async three() {
    const folder = folderOf("three");
    const take = await openTake({ state: "said", view: PHONE, now: ASKED, rig: { answers: ["31"] } });
    const { page } = take;
    // `zoom`: the bar's smaller letters are enlarged to the size of the hours'.
    // `short`: the strip ends higher while it is in the editor, where another box begins under the new button; it grows by that much when it is live.
    const strips = { hours: { height: 156, up: 14 }, notice: { height: 36, zoom: 16 / 14 }, button: { height: 228, up: 22, short: 30 } };
    const found = {};
    const photograph = async (on, when) => {
      const heads = { hours: on.getByText("Monday to Friday").first(), button: on.getByRole("heading", { name: "Try it now" }) };
      for (const [name, { height, up }] of Object.entries(strips)) {
        const stand = () => (heads[name] ? heads[name].evaluate((node) => window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - 260, behavior: "instant" })) : scrollTo(on, 0));
        // Twice: the part comes up its last few pixels when it is first seen.
        await stand();
        await on.waitForTimeout(1200);
        await stand();
        await on.waitForTimeout(500);
        const y = heads[name] ? (await heads[name].boundingBox()).y - up : 0;
        await still(on, join(folder, `${name}-${when}.jpg`), { x: 0, y, width: 390, height });
      }
    };
    await photograph(page, "before");
    await bar(page).getByRole("button", { name: "Quick changes" }).tap();
    await page.getByRole("textbox").first().fill(SAID);
    await page.getByRole("button", { name: "Ask AI" }).tap();
    await sheet(page).getByRole("button", { name: /^2:00 pm/ }).tap();
    await page.getByRole("button", { name: "Done", exact: true }).tap();
    await page.waitForTimeout(1500);
    await photograph(page, "after");
    await sameRequest(take.rig, "31");
    const visitor = await visit(take, "/film-done", PHONE);
    for (const [name, words] of [["hours", visitor.getByText("9 am to 2 pm").last()], ["notice", visitor.getByText("Open Saturday, January 2")], ["button", visitor.getByRole("link", { name: "Try the demo" })]]) {
      await words.first().waitFor({ timeout: 5000 });
      found[name] = await words.first().evaluate((node) => Number.parseFloat(getComputedStyle(node).fontSize));
    }
    await photograph(visitor, "live");
    writeFileSync(join(folder, "log.json"), JSON.stringify({ strips, sizes: found }));
    console.log("three: 9 stills");
    await take.close();
  },

  async tap() {
    const take = await openTake({ state: "said", view: PHONE, now: MONDAY });
    const { page } = take;
    const headline = page.locator("[data-block=hero] h1");
    await roll("tap", take, PHONE, 24, 28, [
      [25, ({ tap }) => tap(headline, "middle")],
      ...typing(25.35, 25.75, "", NEW_HEADLINE[0].length),
      ...typing(25.8, 26.7, NEW_HEADLINE[1]),
      [27, ({ read }) => read("the new headline", headline)],
    ]);
    await take.close();
  },

  async swap() {
    const file = join(OUT, "croissants.jpg");
    const { run } = await import("./render.mjs");
    run(["-y", "-i", "public/images/demos/bakery/hero-case.webp", "-q:v", "3", file]);
    const take = await openTake({ state: "said", view: PHONE, now: MONDAY, rig: { upload: readFileSync(file) } });
    const { page } = take;
    const photo = page.locator("[data-block=photo-text] img");
    await topOf(page, "[data-block=photo-text] img", 84);
    await page.waitForTimeout(400);
    const kept = take.hold("/owner/uploads");
    const chooser = page.waitForEvent("filechooser");
    await roll("swap", take, PHONE, 28, 31, [
      [29, ({ tap }) => tap(photo, "middle")],
      [29.8, ({ read }) => read("Choose a photo", named("Choose a photo")(page))],
      [30, press(named("Choose a photo"))],
      [30.3, async () => (await chooser).setFiles(file)],
    ]);
    // The upload and the closing of the sheet are cut out: the next picture is the page as it then is, its passing note gone.
    kept();
    await page.clock.resume();
    await sheet(page).getByText("Saved, not published.").waitFor();
    await sheet(page).getByRole("button", { name: "Close", exact: true }).tap();
    await page.clock.fastForward(20_000);
    await page.waitForTimeout(1200);
    const folder = folderOf("swapped");
    await still(page, join(folder, "00000.jpg"));
    writeFileSync(join(folder, "log.json"), JSON.stringify({ from: 31, to: 32, frames: 1, ...PHONE.size, touch: true, taps: [] }));
    await take.close();
  },

  async yes() {
    const take = await openTake({ state: "said", view: PHONE, now: MONDAY, rig: { nudges: true } });
    const { page } = take;
    const answer = page.getByRole("button", { name: "Yes, closed" });
    await answer.waitFor();
    const done = take.hold("/owner/edit/nudge");
    await roll("yes", take, PHONE, 32, 36, [
      [32.7, ({ read }) => read("the question", page.getByText("Are you closed?"))],
      [32.8, ({ read }) => read("Yes, closed", answer)],
      [33, press(named("Yes, closed"))],
      [34, () => done()],
      [35, ({ read }) => read("what it did", page.getByText("now shows as closed"))],
    ]);
    await take.close();
  },

  /** Beats 36 to 44: the bigger ask, typed on the computer, and what the site understood. What it builds is the next takes'. */
  async ask() {
    const take = await openTake({ state: "plain", view: DESK, now: ASKED, page: "/film-plain", rig: { answers: ["catering"] } });
    const { page } = take;
    await bar(page).getByRole("button", { name: "Quick changes" }).click();
    await page.mouse.move(700, 400);
    // The gallery stands beside the panel, so the part of the page that stays in the picture is never an empty one.
    await topOf(page, "[data-block=gallery] img", 172);
    await page.waitForTimeout(1200);
    await page.evaluate(() => document.activeElement?.blur());
    const answer = take.hold("/owner/edit/ask");
    const built = take.hold("/owner/edit/ask/build");
    const lines = kept.catering.calls[1].understood;
    await roll("ask", take, DESK, 36, 44, [
      [37, ({ tap }) => tap(page.getByRole("textbox").first(), "middle")],
      ...typing(37.3, 40.6, kept.catering.ask),
      [40.7, ({ read }) => read("the ask", page.getByRole("textbox").first())],
      [40.75, ({ read }) => read("Ask AI", named("Ask AI")(page))],
      [41, press(named("Ask AI"))],
      [41.5, () => answer()],
      [42.2, ({ read }) => read("the first thing it understood", sheet(page).getByText(lines[0]))],
      [42.3, ({ read }) => read("the second", sheet(page).getByText(lines[1]))],
      [42.5, ({ read }) => read("Build", named("Build")(page))],
      [43, press(named("Build"))],
    ]);
    await sameRequest(take.rig, "catering");
    built();
    await take.close();
  },

  wide: () => made("", DESK),
  slim: () => made("-slim", SLIM),
};

/**
 * Beats 44 to 58, in a wide or a narrow window: the page the ask made, in the editor; Publish; the same page as a visitor then has it; the undo; and the
 * home page with the page in its menu and without. The minutes between publishing and live are cut out; the editor's own check for "live" ends them.
 */
async function made(suffix, view) {
  const take = await openTake({ state: "plain", view, now: ASKED, page: "/film-plain", rig: { answers: ["catering"] } });
  const { page, rig } = take;
  const asked = Object.fromEntries(kept.catering.calls[1].answer[1].input.words.map(({ name, text }) => [name, text]));
  const title = (step) => page.getByText(asked[`items/${step}/title`], { exact: true });
  const goLive = async (number, home) => {
    await bar(page).getByText("Going live.").waitFor();
    rig.t.github.merge(number);
    take.shown.path = home;
    take.shown.catering = home === "/film-catered";
    await page.clock.fastForward(16_000);
    rig.t.assets.commit = rig.t.github.pulls[number - 1].mergeCommitSha;
    // The editor says it is live, then loads the page again to show it.
    const again = page.waitForEvent("load", { timeout: 20_000 });
    await page.clock.fastForward(16_000);
    for (let tries = 0; tries < 20; tries += 1) {
      await page.waitForTimeout(100);
      await page.clock.runFor(200).catch(() => null);
    }
    await again;
    await bar(page).getByText("It's live.").waitFor();
    await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  };
  /** The live page file as the editor published it, against the one the set was built from. */
  const published = async (name) => JSON.parse(await rig.t.github.fileAt("main", `src/content/pages/${name}.json`));

  await bar(page).getByRole("button", { name: "Quick changes" }).click();
  await page.getByRole("textbox").first().fill(kept.catering.ask);
  await page.getByRole("button", { name: "Ask AI" }).click();
  await page.getByRole("button", { name: "Build", exact: true }).click();
  await page.waitForURL("**/catering");
  await page.getByText("Changed: A new part").waitFor();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  await sameRequest(rig, "catering");
  await page.waitForTimeout(1500);
  const headline = page.locator("main h1");
  const heading = page.getByRole("heading", { name: asked.heading });
  // The headline stands under the header, its section's own mark in sight. In the narrow window the offers are further down, and the page scrolls to them.
  const above = suffix ? 152 : 158;
  const topOfPage = (on, locator, gap) => locator.evaluate((node, by) => window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - by, behavior: "instant" }), gap);
  await topOfPage(page, headline, above);
  // The pointer waits on the bar's empty part, where it points at nothing.
  await page.mouse.move(view.size.width * 0.72, view.size.height - 28);
  // The editor draws the whole page at once: the film brings its three offers in one by one.
  const parts = [[heading, title(1).locator("xpath=..")], [title(2).locator("xpath=..")], [title(3).locator("xpath=..")]];
  for (const part of parts.flat()) await part.evaluate((node) => void (node.style.opacity = 0));
  const enter = (part) => part.evaluate((node) => {
    node.style.opacity = "";
    node.animate([{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" });
  });
  const going = take.hold("/owner/edit/publish");
  await roll(`page${suffix}`, take, view, 44, 51, [
    [44.2, ({ read }) => read("the new page's headline", headline)],
    ...(suffix ? [[44.6, () => heading.evaluate((node) => window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - 100, behavior: "smooth" }))]] : []),
    ...OFFERS.map((beat, step) => [beat - 0.08, async () => {
      for (const part of parts[step]) await enter(part);
    }]),
    ...[1, 2, 3].map((step) => [47.7 + step / 20, ({ read }) => read(`offer ${step}`, title(step))]),
    [48.7, ({ read }) => read("Publish", inBar("Publish")(page))],
    [49, press(inBar("Publish"))],
    [49.7, ({ read }) => read("what is published", sheet(page).getByText("New page: Catering"))],
    [49.8, ({ read }) => read("Publish, the second time", inSheet("Publish")(page))],
    [50, press(inSheet("Publish"))],
  ], [[49, 50]]);
  going();
  await page.clock.resume();
  await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 1000));
  await goLive(1, "/film-catered");
  // The set's page is the kept answer published by the judge: it has to be what this very editor published too.
  if (JSON.stringify((await published("catering")).blocks) !== JSON.stringify(JSON.parse(readFileSync(join(SET, "src/film/catering.json"), "utf8")).blocks)) throw new Error("The set's page is not what the editor published.");

  const visitor = await visit(take, "/film-catering", view, true);
  await visitor.getByRole("heading", { name: asked.heading }).waitFor();
  const menu = visitor.getByRole("button", { name: "Menu" });
  const link = visitor.locator("header").getByRole("link", { name: "Catering" });
  await roll(`live${suffix}`, { page: visitor, pending: () => 0 }, view, 51, 53, [
    [51.3, ({ read }) => read("the visitor's headline", visitor.locator("main h1"))],
    ...(suffix ? [] : [1, 2, 3].map((step) => [51.4 + step / 20, ({ read }) => read(`the visitor's offer ${step}`, visitor.getByText(asked[`items/${step}/title`], { exact: true }))])),
    [52, ({ tap, hover }) => (suffix ? tap(menu, "middle") : hover(link))],
    [52.7, ({ read }) => read("Catering in the menu", link.locator("visible=true"))],
  ]);

  await bar(page).getByRole("button", { name: /^(\d+ changes?|No changes yet)$/ }).click();
  await page.clock.runFor(1000);
  // The panel takes room from the page, which moves: it is brought back beside it.
  await topOfPage(page, headline, above + (suffix ? 0 : 20));
  await page.clock.runFor(500);
  const undone = take.hold("/owner/edit/publish");
  await roll(`undo${suffix}`, take, view, 53, 56, [
    [53.6, ({ read }) => read("Undo last change", inSheet("Undo last change")(page))],
    [54, press(inSheet("Undo last change"))],
    [54.7, ({ read }) => read("what is taken back", sheet(page).getByText("Page taken off the site: Catering"))],
    [55, press(inSheet("Publish"))],
  ], [[54, 55]]);
  undone();
  await bar(page).getByText("Going live.").waitFor();
  rig.t.github.merge(2);
  const after = await published("catering").catch(() => null);
  if (after !== null && after.status === "live") throw new Error("The undo did not take the page off the site.");
  if (JSON.stringify((await published("home")).blocks) !== JSON.stringify(JSON.parse(readFileSync(join(SET, "src/film/plain.json"), "utf8")).blocks)) throw new Error("The undo left the home page changed.");

  const folder = folderOf(`home${suffix}`);
  const seen = suffix ? view : HOME;
  let place;
  for (const [step, home] of ["/film-catered", "/film-plain"].entries()) {
    // The top of Home, under its menu; in the narrow window the menu is opened.
    const old = await visit(take, home, seen);
    if (suffix) await old.getByRole("button", { name: "Menu" }).click();
    await old.waitForTimeout(1200);
    const link = old.locator("header").getByRole("link", { name: "Catering" }).locator("visible=true");
    if ((await link.count()) !== 1 - step) throw new Error("The menu is not the one of its state.");
    // The pointer rests by the word, and stays where it was when the word is gone.
    place ??= await link.evaluate((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const { right, bottom, height } = range.getBoundingClientRect();
      return { x: right, y: bottom, by: height };
    });
    await still(old, join(folder, `0000${step}.jpg`));
  }
  const pointer = suffix ? { x: place.x + 14, y: place.y - place.by / 2 } : { x: place.x - 16, y: place.y + 5 };
  writeFileSync(join(folder, "log.json"), JSON.stringify({ from: 56, to: 58, frames: 2, ...seen.size, touch: false, taps: [{ beat: 56, ...pointer, hover: true, stays: true }] }));
  console.log(`home${suffix}: 2 stills`);
  await take.close();
}

if (!ready()) await build();
const wanted = process.argv.slice(2).filter((name) => TAKES[name]);
for (const name of wanted.length ? wanted : Object.keys(TAKES)) await TAKES[name]();
