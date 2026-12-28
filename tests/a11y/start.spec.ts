import AxeBuilder from "@axe-core/playwright";
import { type Page, type Route } from "@playwright/test";
import { expect, test } from "./palette-test";
import { startQuestions, startUi } from "../../src/content/start";
import business from "../../src/content/business.json";
import { START_FILE_LIMITS } from "../../src/lib/start-types";
import type {
  StartBeginAnswer,
  StartEntryAnswer,
  StartEntryView,
  StartFailure,
  StartFileAnswer,
  StartFilesDoneAnswer,
  StartSaveAnswer,
  StartScreen,
  StartSendAnswer,
} from "../../src/lib/start-types";

// The client questionnaire against the static preview. The Worker is not here, so every /api/start route is answered by
// page.route, and Turnstile is a stub. Nothing leaves the machine. The spec sets its own widths, so it runs once.

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const KEY = "k".repeat(43);
const WHO = { business: "Corner Loaf", firstName: "Dana", email: "dana@example.org" };
const REFUSAL = "I can't take that kind of file here. Email it to me instead.";
/** The Worker's two refusals these tests meet, as it words them (worker/site-start-http.ts). */
const KIND_REFUSED: StartFailure = { ok: false, error: "kind", message: `${REFUSAL} ${business.email}` };
const DEAD_KEY: StartFailure = { ok: false, error: "no_key", message: startUi.deadLink };
const entryBody = (view: Pick<StartEntryView, "answers" | "updatedAt" | "sent">): StartEntryAnswer => ({ ok: true, who: WHO, version: 1, files: [], ...view });

const TURNSTILE_STUB = `(() => {
  let options = null;
  let count = 0;
  const issue = () => setTimeout(() => options.callback("test-token-" + ++count), 0);
  window.turnstile = { render(el, o) { options = o; issue(); return "w1"; }, reset() { issue(); }, remove() {} };
})();`;

type Call = { path: string; headers: Record<string, string>; body: Record<string, unknown> | null };
type Api = { key?: string | null; send?: { status: number; body: StartFailure; after?: Promise<void> }; entry?: { status: number; body: StartEntryAnswer | StartFailure } };

async function mock(page: Page, api: Api = {}): Promise<Call[]> {
  const calls: Call[] = [];
  const answer = (route: Route, body: StartBeginAnswer | StartEntryAnswer | StartSaveAnswer | StartSendAnswer | StartFileAnswer | StartFilesDoneAnswer | StartFailure, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  await page.route("https://challenges.cloudflare.com/**", (route) => route.fulfill({ contentType: "text/javascript", body: TURNSTILE_STUB }));
  await page.route("**/api/start/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/api/start/", "");
    const headers = request.headers();
    calls.push({ path, headers, body: path === "file" || path === "entry" ? null : (request.postDataJSON() as Record<string, unknown>) });
    const key = api.key === undefined ? KEY : api.key;
    if (path === "begin") return answer(route, { ok: true, key, emailed: true });
    if (path === "save") return answer(route, { ok: true, updatedAt: new Date().toISOString() });
    if (path === "send" && api.send) {
      await api.send.after;
      return answer(route, api.send.body, api.send.status);
    }
    if (path === "send") return answer(route, { ok: true, event: "Submitted", filesOffered: key !== null, updatedAt: key === null ? "" : new Date().toISOString() });
    if (path === "entry") return answer(route, api.entry?.body ?? DEAD_KEY, api.entry?.status ?? 401);
    if (path === "file") {
      const name = decodeURIComponent(headers["x-file-name"] ?? "");
      if (name.endsWith(".svg")) return answer(route, KIND_REFUSED, 400);
      return answer(route, { ok: true, file: { id: "f1", name, kind: "png", bytes: 8, at: new Date().toISOString() } });
    }
    return answer(route, { ok: true, reported: 1 });
  });
  return calls;
}

const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const screenById = (id: string): StartScreen => startQuestions.screens.find((s) => s.id === id) as StartScreen;

/** Puts the browser where a client would be after the welcome, without walking there. */
async function jump(page: Page, at: string, extra: Record<string, unknown> = {}) {
  const draft = { v: 1, key: null, begun: true, who: WHO, answers: {}, updatedAt: new Date().toISOString(), at, dirty: false, sent: [], files: [], filesOffered: false, ...extra };
  await page.evaluate((text) => window.localStorage.setItem("hl-start", text), JSON.stringify(draft));
  await page.reload({ waitUntil: "networkidle" });
}

async function scan(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations, `Accessibility violations on ${label}`).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `sideways scroll on ${label}`).toBe(0);
}

async function begin(page: Page) {
  await page.goto("/start", { waitUntil: "networkidle" });
  await page.getByLabel(startUi.welcome.business).fill(WHO.business);
  await page.getByLabel(startUi.welcome.firstName).fill(WHO.firstName);
  await page.getByLabel(startUi.welcome.email).fill(WHO.email);
  await button(page, startUi.welcome.go).click();
  await expect(heading(page)).toHaveText(screenById("what").question);
}

/** Answers one screen from the keyboard (Space on a radio does not move on by itself; a tap does). */
async function answer(page: Page, screen: StartScreen) {
  const radio = (name: string) => page.getByRole("radio", { name, exact: true });
  const box = (name: string) => page.getByRole("checkbox", { name, exact: true });
  switch (screen.kind) {
    case "text":
      await page.getByRole("textbox", { name: screen.question }).fill(`About ${screen.id}`);
      break;
    case "choice":
      await radio(screen.options[0]?.label ?? "").press("Space");
      break;
    case "chips":
      await box(screen.options[0]?.label ?? "").press("Space");
      break;
    case "pair":
      await radio(screen.a.label).press("Space");
      break;
    case "verdict":
      await radio(startUi.verdicts.love).press("Space");
      break;
    case "swatches":
      await box(screen.moods[0]?.label ?? "").press("Space");
      break;
    case "picks":
      await radio(screen.options[0]?.label ?? "").press("Space");
      break;
    case "sites": {
      const site = screen.groups[0]?.sites[0];
      await button(page, `${startUi.tell}: ${site?.name}`).click();
      await radio(startUi.like).press("Space");
      break;
    }
    case "list": {
      const field = screen.fields.find((f) => f.kind !== "chips");
      await page.getByRole("textbox", { name: field && screen.fields.length > 1 ? field.label : `${screen.rowLabel} 1` }).first().fill(`Row for ${screen.id}`);
      break;
    }
    case "facts":
      for (const field of screen.fields) await page.getByLabel(field.label, { exact: true }).fill(`My ${field.id}`);
      break;
  }
}

/** Walks every screen and closing moment to the review, answering what `answerIt` picks and skipping the rest. */
async function walk(page: Page, answerIt: (screen: StartScreen) => boolean) {
  for (const chapter of startQuestions.chapters) {
    for (const screen of startQuestions.screens.filter((s) => s.chapter === chapter.number)) {
      await expect(heading(page)).toHaveText(screen.question);
      if (answerIt(screen)) {
        await answer(page, screen);
        await button(page, startUi.next).click();
      } else {
        await button(page, startUi.skip).click();
      }
    }
    await expect(heading(page)).toHaveText(chapter.closes);
    await button(page, startUi.next).click();
  }
  await expect(heading(page)).toHaveText(startUi.review.title);
}

const sentBody = (calls: Call[]) => calls.find((c) => c.path === "send")?.body as { answers: Record<string, unknown>; who: unknown; turnstileToken?: string };

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "this spec sets its own widths, so one project is enough");
});

for (const [width, height] of [
  [390, 844],
  [1440, 900],
] as const) {
  test.describe(`at ${width} wide`, () => {
    test.use({ viewport: { width, height } });

    test("the welcome and one screen of each kind pass axe", async ({ page }) => {
      test.slow(); // eleven scans
      await mock(page);
      await page.goto("/start", { waitUntil: "networkidle" });
      await scan(page, "the welcome");
      for (const id of ["what", "website", "needs", "pair-light", "thing-popup", "colors", "ride", "samples", "mine", "facts"]) {
        await jump(page, id);
        await expect(heading(page)).toHaveText(screenById(id).question);
        await scan(page, id);
      }
    });

    test("a chapter's end, the review and the files offer pass axe; a file is taken or refused plainly", async ({ page }) => {
      const sent = [new Date().toISOString()];
      const answers: StartEntryView["answers"] = { what: "Bread.", "pair-light": "a", samples: { bakery: { verdict: "like", reasons: ["colors"] } } };
      const calls = await mock(page, { entry: { status: 200, body: entryBody({ answers, updatedAt: "2000-01-01T00:00:00.000Z", sent }) } });
      await page.goto("/start", { waitUntil: "networkidle" });
      await jump(page, `end-${startQuestions.chapters[0]?.number}`, { answers });
      await scan(page, "a chapter's end");
      await jump(page, "review", { answers });
      await expect(button(page, startUi.review.send)).toBeVisible();
      await scan(page, "the review");

      await jump(page, "thanks", { key: KEY, sent, filesOffered: true, answers });
      await expect(page.getByText(startUi.files.offer)).toBeVisible();
      await scan(page, "the files offer");
      await button(page, startUi.files.notNow).click();
      await expect(button(page, startUi.files.reopen)).toBeFocused();
      await expect(page.getByText(startUi.files.offer)).toHaveCount(0);
      await button(page, startUi.files.reopen).click();
      await page.locator('input[type="file"]').setInputFiles([
        { name: "logo mark.png", mimeType: "image/png", buffer: Buffer.from("12345678") },
        { name: "logo.svg", mimeType: "image/svg+xml", buffer: Buffer.from("<svg/>") },
      ]);
      const files = page.getByRole("list", { name: startUi.files.listLabel });
      await expect(files.getByText(startUi.files.added, { exact: true })).toBeVisible();
      await expect(files.getByText(REFUSAL)).toBeVisible();
      // The Worker's line ends with the address; the screen shows it once, as a link.
      await expect(files.getByRole("listitem").filter({ hasText: REFUSAL })).toContainText(`${REFUSAL} ${business.email}`);
      await expect(files.getByRole("link", { name: business.email })).toHaveCount(1);
      await expect.poll(() => calls.filter((c) => c.path === "files-done").length).toBe(1);
      const upload = calls.find((c) => c.path === "file");
      expect(upload?.headers).toMatchObject({ "x-start-key": KEY, "x-file-name": "logo%20mark.png" });
      await scan(page, "the files list");
    });
  });
}

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("answering only the four needed questions gets to thanks", async ({ page }) => {
    test.slow();
    const calls = await mock(page);
    await begin(page);
    expect(new URL(page.url()).hash).toBe(`#k=${KEY}`);
    expect(new URL(page.url()).search).toBe("");

    // The needed screen has no Skip, and Next on an empty box says so.
    await expect(button(page, startUi.skip)).toHaveCount(0);
    await button(page, startUi.next).click();
    await expect(page.getByRole("alert").filter({ hasText: startUi.mustNeed })).toBeVisible();

    await walk(page, (screen) => screen.needed === true);
    await button(page, startUi.review.send).click();
    await expect(heading(page)).toHaveText(startUi.thanks.title);

    expect(calls.find((c) => c.path === "begin")?.body).toMatchObject({ ...WHO, company_fax: "", turnstileToken: "test-token-1" });
    expect(Object.keys(sentBody(calls).answers)).toEqual(["what"]);
    expect(sentBody(calls).who).toEqual(WHO);
    expect(calls.filter((c) => c.path === "save" || c.path === "send").every((c) => c.headers["x-start-key"] === KEY)).toBe(true);
  });

  test("answering everything sends every answer", async ({ page }) => {
    test.slow();
    const calls = await mock(page);
    await begin(page);
    await walk(page, () => true);
    await expect(page.getByText(startUi.review.none).first()).toBeVisible();
    await button(page, startUi.review.send).click();
    await expect(heading(page)).toHaveText(startUi.thanks.title);
    expect(Object.keys(sentBody(calls).answers).sort()).toEqual(startQuestions.screens.map((s) => s.id).sort());
  });

  test("a tap on a card moves on, the arrow keys only choose", async ({ page }) => {
    await mock(page);
    await page.goto("/start", { waitUntil: "networkidle" });
    await jump(page, "pair-light");
    await expect(page.getByText("Your vibe, question 1 of 6. This or that, 1 of 10.")).toBeAttached();
    await page.getByRole("radio", { name: "Light", exact: true }).press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Dark", exact: true })).toBeChecked();
    await expect(heading(page)).toHaveText(screenById("pair-light").question);
    await page.getByText("Light", { exact: true }).click();
    await expect(heading(page)).toHaveText(screenById("pair-space").question);
    await expect(heading(page)).toBeFocused();
    await button(page, startUi.back).click();
    await expect(page.getByRole("radio", { name: "Light", exact: true })).toBeChecked();
  });

  test("the emailed link opens the answers, and a dead one keeps what this device has", async ({ page }) => {
    const answers = { what: "Bread.", website: { pick: "no" } };
    const calls = await mock(page, { entry: { status: 200, body: entryBody({ answers, updatedAt: "2026-01-01T00:00:00.000Z", sent: [] }) } });
    await page.goto(`/start#k=${KEY}`, { waitUntil: "networkidle" });
    await expect(heading(page)).toHaveText(screenById("online").question);
    expect(calls.find((c) => c.path === "entry")?.headers["x-start-key"]).toBe(KEY);

    await page.unroute("**/api/start/**");
    await mock(page, { entry: { status: 401, body: DEAD_KEY } });
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("status").filter({ hasText: startUi.deadLink })).toBeVisible();
    await expect(page.getByLabel(startUi.welcome.business)).toHaveValue(WHO.business);
    expect(new URL(page.url()).hash).toBe("");
  });

  test("a returning client can get back to Send, and is taken to what stops it", async ({ page }) => {
    const sent = [new Date().toISOString()];
    await mock(page, { entry: { status: 200, body: entryBody({ answers: {}, updatedAt: "2026-01-01T00:00:00.000Z", sent }) } });
    await page.goto(`/start#k=${KEY}`, { waitUntil: "networkidle" });
    await expect(heading(page)).toHaveText(startUi.review.title);
    await button(page, `${startUi.review.edit} ${startQuestions.chapters[0]?.name}`).click();
    await button(page, startUi.toReview).click();
    await button(page, startUi.review.update).click();
    const missing = page.getByRole("group", { name: startUi.review.missing });
    await expect(missing).toBeFocused();
    await expect(missing).toBeInViewport();
    // Focus reads it out; a live region would say it a second time.
    await expect(page.getByRole("alert").filter({ hasText: startUi.review.missing })).toHaveCount(0);
  });

  test("a Send that is refused is read once, where focus lands, and never takes focus from a client who has moved on", async ({ page }) => {
    const answers = { what: "Bread." };
    const entry = { status: 200, body: entryBody({ answers, updatedAt: "2026-01-01T00:00:00.000Z", sent: [new Date().toISOString()] }) };
    const tooSoon: StartFailure = { ok: false, error: "rate_limited", message: startUi.review.tooSoon, updatedAt: "2026-01-02T00:00:00.000Z" };
    await mock(page, { entry, send: { status: 429, body: tooSoon } });
    await page.goto(`/start#k=${KEY}`, { waitUntil: "networkidle" });
    await button(page, startUi.review.update).click();
    const failure = page.getByText(startUi.review.tooSoon);
    await expect(failure).toBeFocused();
    await expect(failure).toBeInViewport();
    await expect(page.getByRole("alert").filter({ hasText: startUi.review.tooSoon })).toHaveCount(0);
    // The browser knows the copy the Worker kept, so what is typed next is measured against it.
    expect(await page.evaluate(() => (JSON.parse(window.localStorage.getItem("hl-start") ?? "{}") as { base?: string }).base)).toBe("2026-01-02T00:00:00.000Z");

    await page.unroute("**/api/start/**");
    await mock(page, { entry, send: { status: 401, body: DEAD_KEY } });
    await button(page, startUi.review.update).click();
    const dead = page.getByRole("group", { name: startUi.deadLink });
    await expect(dead).toBeFocused();
    await page.waitForTimeout(300);
    await expect(page.getByRole("status").filter({ hasText: startUi.deadLink })).toHaveCount(0);

    let release = () => {};
    const after = new Promise<void>((resolve) => (release = resolve));
    await page.reload({ waitUntil: "networkidle" });
    await page.unroute("**/api/start/**");
    await mock(page, { entry, send: { status: 401, body: DEAD_KEY, after } });
    await button(page, startUi.review.update).click();
    await button(page, `${startUi.review.edit} ${startQuestions.chapters[0]?.name}`).click();
    const box = page.getByRole("textbox", { name: screenById("what").question });
    await box.click();
    release();
    // Not where focus is, so this time the live region says it.
    await expect(page.getByRole("status").filter({ hasText: startUi.deadLink })).toHaveCount(1);
    await expect(box).toBeFocused();
  });

  test("focus stays put when a row goes, a full set of chips says why, and a tap is announced", async ({ page }) => {
    await mock(page);
    await page.goto("/start", { waitUntil: "networkidle" });
    await jump(page, "online", { answers: { online: [{ link: "one.example" }, { link: "two.example" }] } });
    const list = screenById("online") as Extract<StartScreen, { kind: "list" }>;
    await button(page, `${startUi.remove} ${list.rowLabel} 1`).click();
    await expect(page.locator("input:focus")).toHaveCount(1);
    await expect(page.locator("input[type=text]:not([name])")).toHaveValue("two.example");

    const feel = screenById("feel") as Extract<StartScreen, { kind: "chips" }>;
    await jump(page, "feel", { answers: { feel: { picks: feel.options.slice(0, feel.max).map((o) => o.id) } } });
    const own = page.getByRole("textbox", { name: feel.ownWord });
    await expect(own).not.toBeEditable();
    await expect(own).toHaveAccessibleDescription(startUi.max.replace("{max}", String(feel.max)));

    await jump(page, "pair-light");
    await expect(page.getByRole("radiogroup")).toHaveAccessibleDescription(startUi.movesOn);
  });

  test("on a preview the answers stay on the device and Send carries a token", async ({ page }) => {
    const calls = await mock(page, { key: null });
    await begin(page);
    await page.getByRole("textbox").fill("Bread.");
    await button(page, startUi.next).click();
    await expect(page.getByRole("status").filter({ hasText: startUi.savedDevice })).toBeVisible();
    await page.reload({ waitUntil: "networkidle" });
    await expect(heading(page)).toHaveText(screenById("website").question);

    await jump(page, "review", { answers: { what: "Bread." } });
    await button(page, startUi.review.send).click();
    await expect(page.getByText(startUi.files.unavailable)).toBeVisible();
    await expect(page.getByRole("link", { name: /@/ })).toBeVisible();
    expect(sentBody(calls).turnstileToken).toBeTruthy();
    expect(calls.some((c) => c.path === "save")).toBe(false);
  });

  test("on a site with no public email the files offer names no email and has no empty link", async ({ page }) => {
    const sent = [new Date().toISOString()];
    const answers: StartEntryView["answers"] = { what: "Bread." };
    await mock(page, { entry: { status: 200, body: entryBody({ answers, updatedAt: "2000-01-01T00:00:00.000Z", sent }) } });
    // The page takes its email from the data in its own HTML: here, a site whose owner has taken it off.
    await page.route("**/start", async (route) => {
      const response = await route.fetch();
      const html = await response.text();
      const bare = html.replaceAll(`\\"email\\":\\"${business.email}\\"`, '\\"email\\":\\"\\"');
      expect(bare).not.toBe(html);
      await route.fulfill({ response, body: bare });
    });
    await page.goto("/start", { waitUntil: "networkidle" });
    await jump(page, "thanks", { key: null, sent, answers });
    await expect(page.getByText(startUi.withoutEmail.unavailable, { exact: true })).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    await jump(page, "thanks", { key: KEY, sent, filesOffered: true, answers });
    await page.locator('input[type="file"]').setInputFiles({ name: "van.jpg", mimeType: "image/jpeg", buffer: Buffer.alloc(START_FILE_LIMITS.fileBytes + 1) });
    await expect(page.getByText(startUi.withoutEmail.tooBig, { exact: true })).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  });
});
