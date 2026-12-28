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
import { kept, makeOwner, routeOwner, sameRequest } from "./rig.mjs";
import { CATERED, SET, build, ready } from "./set.mjs";
import { FPS, SAID, at, saidAt, words } from "./timeline.mjs";

const frameOf = (beat) => Math.round(at(beat) * FPS);
const PHONE = { size: { width: 390, height: 844 }, scale: 3, touch: true };
const DESK = { size: { width: 1024, height: 660 }, scale: 2.6, touch: false };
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
  const owner = await makeOwner(state, { now, ...options });
  const gates = new Map();
  const pending = await routeOwner(page, owner, { upload: options.upload, gate: (name) => gates.get(name)?.wait ?? null });
  const shown = { path };
  await page.route(`${base}/`, async (route) => {
    if (shown.path === "/film-said") return route.continue();
    await route.fulfill({ response: await route.fetch({ url: base + shown.path }) });
  });
  await page.goto(`${base}/`);
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  await page.getByRole("region", { name: "Edit mode" }).waitFor();
  await page.waitForTimeout(900);
  const hold = (name) => {
    let open;
    gates.set(name, { wait: new Promise((done) => (open = done)) });
    return () => (gates.delete(name), open());
  };
  return { page, rig: owner.rig, pending, hold, shown, close: async () => (await browser.close(), server.close()) };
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
  const list = cues.map(([beat, act]) => ({ beat, act, frame: frameOf(beat) })).sort((a, b) => a.frame - b.frame);
  const tap = async (beat, locator) => {
    const box = await locator.boundingBox();
    const place = { x: box.x + Math.min(box.width / 2, 150), y: box.y + box.height / 2 };
    if (view.touch) await page.touchscreen.tap(place.x, place.y);
    else await page.mouse.click(place.x, place.y);
    taps.push({ beat, ...place });
  };
  await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 2000));
  await page.evaluate(() => window.__step(5000));
  let clock = 0;
  for (let index = 0; index < frames; index += 1) {
    const due = list.filter((cue) => cue.frame === first + index);
    for (const cue of due) await cue.act({ page, tap: (locator) => tap(cue.beat, locator) });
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
  writeFileSync(join(folder, "log.json"), JSON.stringify({ from, to, frames, ...view.size, touch: view.touch, taps }, null, 1));
  console.log(`${name}: ${frames} frames, ${taps.length} taps`);
}

/** One cue a letter: takes `erase` away letter by letter, then types `text`. */
const typing = (from, to, text, erase = 0) => {
  const keys = [...Array.from({ length: erase }, () => "Backspace"), ...text];
  return keys.map((key, step) => [from + ((to - from) * step) / keys.length, async ({ page }) => page.keyboard.press(key === " " ? "Space" : key)]);
};

const ASKED = "2026-12-27T15:00:00.000Z";
const MONDAY = "2026-12-28T15:00:00.000Z";

const TAKES = {
  async say() {
    const take = await openTake({ state: "said", view: PHONE, now: ASKED, rig: { answers: ["31"] } });
    const { page } = take;
    if (kept[31].ask !== SAID) throw new Error("The spoken sentence is not the kept ask.");
    const answer = take.hold("/owner/edit/ask");
    const heard = words(SAID).map((_, step) => [saidAt(step), ({ page: on }) => on.evaluate((transcript) => window.__hears.onresult({ results: [[{ transcript }]] }), words(SAID).slice(0, step + 1).join(" "))]);
    await roll("say", take, PHONE, 2, 19, [
      [4, ({ tap }) => tap(bar(page).getByRole("button", { name: "Quick changes" }))],
      [5, ({ tap }) => tap(page.getByRole("button", { name: "Speak your ask" }))],
      ...heard,
      [14.75, () => page.evaluate(() => window.__hears.stop())],
      [15, ({ tap }) => tap(page.getByRole("button", { name: "Ask AI" }))],
      [16, () => answer()],
      [18, ({ tap }) => tap(sheet(page).getByRole("button", { name: /^2:00 pm/ }))],
    ]);
    await sameRequest(take.rig, "31");
    await take.close();
  },

  /** Beats 19 to 24: the three places of the page the one ask changes, before it and after it. */
  async three() {
    const folder = join(OUT, "takes/three");
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    const take = await openTake({ state: "said", view: PHONE, now: ASKED, rig: { answers: ["31"] } });
    const { page } = take;
    const strips = { hours: { height: 186 }, notice: { height: 92 }, button: { height: 214 } };
    const photograph = async (when) => {
      await page.mouse.move(0, 0);
      const spots = {
        hours: () => page.getByText("Monday to Friday", { exact: false }).first().evaluate((node) => (window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - 520, behavior: "instant" }), 510)),
        notice: () => page.evaluate(() => (window.scrollTo({ top: 0, behavior: "instant" }), 0)),
        button: () => page.getByRole("heading", { name: "Try it now" }).evaluate((node) => (window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - 520, behavior: "instant" }), 484)),
      };
      for (const [name, { height }] of Object.entries(strips)) {
        // Twice: the part comes up its last few pixels when it is first seen.
        await spots[name]();
        await page.waitForTimeout(1200);
        const y = await spots[name]();
        await page.waitForTimeout(500);
        await page.screenshot({ path: join(folder, `${name}-${when}.jpg`), type: "jpeg", quality: 93, clip: { x: 0, y, width: 390, height } });
      }
    };
    await photograph("before");
    await bar(page).getByRole("button", { name: "Quick changes" }).tap();
    await page.getByRole("textbox").first().fill(SAID);
    await page.getByRole("button", { name: "Ask AI" }).tap();
    await sheet(page).getByRole("button", { name: /^2:00 pm/ }).tap();
    await page.getByRole("button", { name: "Done", exact: true }).tap();
    await page.waitForTimeout(1500);
    await photograph("after");
    await sameRequest(take.rig, "31");
    writeFileSync(join(folder, "log.json"), JSON.stringify({ strips }));
    console.log("three: 6 stills");
    await take.close();
  },

  async tap() {
    const take = await openTake({ state: "said", view: PHONE, now: MONDAY });
    const { page } = take;
    await roll("tap", take, PHONE, 24, 28, [
      [25, ({ tap }) => tap(page.locator("[data-block=hero] h1"))],
      ...typing(25.55, 26, "", NEW_HEADLINE[0].length),
      ...typing(26, 27.1, NEW_HEADLINE[1]),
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
    await roll("swap", take, PHONE, 28, 32, [
      [29, ({ tap }) => tap(photo)],
      [30, ({ tap }) => tap(page.getByRole("button", { name: "Choose a photo" }))],
      [30.4, async () => (await chooser).setFiles(file)],
      [31, () => kept()],
    ]);
    await take.close();
  },

  async yes() {
    const take = await openTake({ state: "said", view: PHONE, now: MONDAY, rig: { nudges: true } });
    const { page } = take;
    const answer = page.getByRole("button", { name: "Yes, closed" });
    await answer.waitFor();
    const done = take.hold("/owner/edit/nudge");
    await roll("yes", take, PHONE, 32, 36, [
      [33, ({ tap }) => tap(answer)],
      [34, () => done()],
    ]);
    await take.close();
  },

  async ask() {
    const take = await openTake({ state: "plain", view: DESK, now: ASKED, page: "/film-plain", rig: { answers: ["11"] } });
    const { page } = take;
    await bar(page).getByRole("button", { name: "Quick changes" }).click();
    await page.mouse.move(700, 400);
    await page.waitForTimeout(500);
    await page.evaluate(() => document.activeElement?.blur());
    const answer = take.hold("/owner/edit/ask");
    const going = take.hold("/owner/edit/publish");
    await roll("ask", take, DESK, 36, 52, [
      [37, ({ tap }) => tap(page.getByRole("textbox").first())],
      ...typing(37.5, 41.4, kept[11].ask),
      [42, ({ tap }) => tap(page.getByRole("button", { name: "Ask AI" }))],
      [44, () => answer()],
      [46, ({ tap }) => tap(page.getByRole("button", { name: "Done", exact: true }))],
      [48, ({ tap }) => tap(bar(page).getByRole("button", { name: "Publish", exact: true }))],
      [50, ({ tap }) => tap(sheet(page).getByRole("button", { name: "Publish", exact: true }))],
      [51, () => going()],
    ], [[44, 45.5], [48, 50]]);
    await sameRequest(take.rig, "11");
    await take.close();
  },

  /** The same owner some minutes later, in three takes: the change is live; it is taken back; and it is gone. The minutes between them are cut out. */
  async undo() {
    const take = await openTake({ state: "plain", view: DESK, now: ASKED, page: "/film-plain", rig: { answers: ["11"] } });
    const { page, rig } = take;
    const heading = CATERED.block.content.heading;
    /** GitHub merges change `number`, the site is built from it, and the editor's own look every 15 seconds finds it live. */
    const goLive = async (number, path) => {
      await bar(page).getByText("Going live.").waitFor();
      rig.t.github.merge(number);
      take.shown.path = path;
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
    const stand = async (top) => {
      await page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), top);
      await page.clock.runFor(300);
      await page.waitForTimeout(700);
    };
    await bar(page).getByRole("button", { name: "Quick changes" }).click();
    await page.getByRole("textbox").first().fill(kept[11].ask);
    await page.getByRole("button", { name: "Ask AI" }).click();
    await page.getByRole("button", { name: "Done", exact: true }).click();
    await bar(page).getByRole("button", { name: "Publish", exact: true }).click();
    await sheet(page).getByRole("button", { name: "Publish", exact: true }).click();
    await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 1000));
    await goLive(1, "/film-catered");
    const home = JSON.parse(await rig.t.github.fileAt("main", "src/content/pages/home.json"));
    const made = home.blocks.find((block) => block.type === "prose" && block.content.heading === heading);
    if (JSON.stringify(made?.content) !== JSON.stringify(CATERED.block.content)) throw new Error(`The set's page is not what was published: ${JSON.stringify(made)}`);
    const top = await page.getByRole("heading", { name: heading }).evaluate((node) => Math.round(node.getBoundingClientRect().top + scrollY - 290));
    await stand(top);
    await roll("live", take, DESK, 52, 53, []);

    await bar(page).getByRole("button", { name: /^(\d+ changes?|No changes yet)$/ }).click();
    await page.clock.runFor(1000);
    const undone = take.hold("/owner/edit/publish");
    await roll("undo", take, DESK, 53, 55, [
      [53.5, ({ tap }) => tap(sheet(page).getByRole("button", { name: "Undo last change" }))],
      [54.5, ({ tap }) => tap(sheet(page).getByRole("button", { name: "Publish", exact: true }))],
    ], [[53.5, 55]]);
    undone();
    await goLive(2, "/film-plain");
    if ((await rig.t.github.fileAt("main", "src/content/pages/home.json")).includes(heading)) throw new Error("The undo did not take the section out.");
    await stand(top);
    await roll("undone", take, DESK, 55, 56, []);
    await take.close();
  },
};

if (!ready()) await build();
const wanted = process.argv.slice(2).filter((name) => TAKES[name]);
for (const name of wanted.length ? wanted : Object.keys(TAKES)) await TAKES[name]();
