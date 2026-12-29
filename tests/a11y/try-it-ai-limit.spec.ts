import { expect, test, type Locator, type Page, type Route } from "@playwright/test";
import { siteConfig } from "../../site.config";
import { activate, askBox, axeClean, chat, expectShortened, headline, isTouch, leaveChat, openAsk, openSamples, sampleHeadline, webkitHeaders } from "./edit-sheet-support";

// Try-it mode with the demo AI on (2026-12-20): the line is live with a note that says what the demo is; once this visitor's or the
// site's asks are used up, or the demo's AI does not answer, the note says so instead and nothing more is asked, and the sample asks
// still play in the tab. The line itself stays live, because a free command needs no AI (build 11).
// The editor script is the production one with the ask on (`tryItEditorJs({ ai: true })`), and the route's answers are fixed here, so
// this proves the browser side only; worker/try-it-ask.test.ts covers the route, Turnstile and the meter.
const TURNSTILE_STUB = `(() => {
  let count = 0;
  window.turnstile = { render(el, o) { setTimeout(() => o.callback("test-token-" + ++count), 0); return "w1"; }, reset() {}, remove() {} };
})();`;

const NOTE = "This is a sample. It runs on a smaller, faster AI than I set up for your own site, and it has a daily limit, so it may not be available. Your own site's editor does more.";

interface EditorJs {
  tryItEditorJs(opts: { colors: Record<string, string>; photoBytes: number; ai: boolean; turnstileSiteKey: string | null }): string;
}
const EDITOR_JS_PATH = "../../worker/editor/edit-mode/try-it/editor-js";
const editorJs = (): Promise<EditorJs> => import(EDITOR_JS_PATH) as Promise<EditorJs>;

type Status = { status: number; body?: Record<string, unknown> };

/** The production editor script with the demo AI on, a stubbed Turnstile, and the route answering `status` to GET. Returns the POSTs it gets. */
async function aiOn(page: Page, status: Status, answer?: Record<string, unknown>): Promise<Record<string, unknown>[]> {
  const { tryItEditorJs } = await editorJs();
  const script = tryItEditorJs({ colors: siteConfig.editor.pageColors, photoBytes: 20_000_000, ai: true, turnstileSiteKey: "1x00000000000000000000AA" });
  await page.route("**/_try-it/editor.js", (route: Route) => route.fulfill({ status: 200, contentType: "application/javascript", body: script }));
  await page.route("https://challenges.cloudflare.com/**", (route: Route) => route.fulfill({ status: 200, contentType: "text/javascript", body: TURNSTILE_STUB }));
  const posts: Record<string, unknown>[] = [];
  await page.route("**/api/try-it/ask", async (route: Route) => {
    if (route.request().method() === "POST") {
      posts.push(route.request().postDataJSON() as Record<string, unknown>);
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(answer ?? { ok: false, outcome: "bad", message: "No." }) });
      return;
    }
    await route.fulfill({ status: status.status, contentType: "application/json", body: JSON.stringify(status.body ?? { error: "not_found" }) });
  });
  return posts;
}

const BACK_TOMORROW = "Asks are back tomorrow.";

/** A sample still plays: it changes the heading the demo's samples change (SAMPLE_HEADLINE) in this tab and sends nothing to the demo's route. */
async function samplePlays(page: Page, posts: Record<string, unknown>[], touch: boolean, before: number): Promise<void> {
  const hero = sampleHeadline(page);
  const original = await hero.innerText();
  const dlg = await openSamples(page, hero, touch);
  await activate(page, dlg.getByRole("button", { name: /^Make this headline shorter/ }), touch);
  await expectShortened(hero, original);
  await leaveChat(page, touch);
  expect(posts).toHaveLength(before);
}

/** Past the limit the line stays live (a free command needs no AI): the note under it keeps saying why, and anything else sent is refused, keeps its words and reaches no AI. */
async function sendsNothing(page: Page, dlg: Locator, why: string, refusal: string, posts: Record<string, unknown>[], touch: boolean, before: number): Promise<void> {
  const box = askBox(page);
  await expect(box).toBeEditable();
  await expect(box).toHaveAccessibleDescription(new RegExp(why.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  await box.fill("Write me a poem");
  await activate(page, dlg.getByRole("button", { name: "Send", exact: true }), touch);
  await expect(page.getByText(refusal, { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(box).toHaveValue("Write me a poem");
  expect(posts).toHaveLength(before);
  await box.fill("");
}

test.describe("the demo AI's line: what it is, and its limit", () => {
  test.beforeEach(async ({ page, browserName }, testInfo) => {
    if (isTouch(testInfo)) await page.setViewportSize({ width: 390, height: 844 });
    await webkitHeaders(page, browserName);
  });

  test("the live line carries the note; after the visitor's last ask it says so and asks no more, and the samples still play", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const posts = await aiOn(page, { status: 200, body: { ok: true, visitorLeft: 1, visitorAsks: 3, siteLeft: true, maxAskChars: 500 } }, {
      ok: true,
      outcome: "done",
      message: "Done. Nothing is saved: it is only in this tab.",
      status: { visitorLeft: 0, siteLeft: true },
      changes: [],
    });
    await page.goto("/?try-it");
    const bar = page.getByRole("region", { name: "Edit mode demo" });
    await expect(bar.getByText("No changes yet")).toBeVisible();
    const dlg = await openAsk(page, headline(page), touch);
    const box = askBox(page);
    await expect(dlg.getByText(NOTE, { exact: true })).toBeVisible();
    await expect(box).toBeEnabled();
    await expect(box).toHaveAccessibleDescription(new RegExp(NOTE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    await axeClean(page);

    await box.fill("Make the headline different");
    await activate(page, dlg.getByRole("button", { name: "Send", exact: true }), touch);
    await expect.poll(() => posts.length).toBe(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.sheet")).toBeHidden();

    const again = await openAsk(page, headline(page), touch);
    const why = "You've used your demo asks for today. You can still try the samples.";
    await expect(again.getByText(why, { exact: true })).toBeVisible();
    await expect(again.getByText(NOTE, { exact: true })).toHaveCount(0);
    await sendsNothing(page, again, why, BACK_TOMORROW, posts, touch, 1);
    await axeClean(page);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.sheet")).toBeHidden();
    // Started over, so the samples offered are the tapped headline's: on a computer, See chat leaves the words and offers the page's.
    await activate(page, page.locator('[data-act="line-chat"]').filter({ visible: true }).first(), touch);
    await activate(page, chat(page).getByRole("button", { name: "Start over", exact: true }), touch);
    await expect(chat(page).getByText("Make the headline different")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.sheet")).toBeHidden();
    await samplePlays(page, posts, touch, 1);
  });

  test("the site's asks used up for today: the line says so, and the samples still play", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const posts = await aiOn(page, { status: 200, body: { ok: true, visitorLeft: 3, visitorAsks: 3, siteLeft: false, maxAskChars: 500 } });
    await page.goto("/?try-it");
    await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
    const dlg = await openAsk(page, headline(page), touch);
    const why = "The demo's asks are used up for today. You can still try the samples.";
    await expect(dlg.getByText(why, { exact: true })).toBeVisible();
    await sendsNothing(page, dlg, why, BACK_TOMORROW, posts, touch, 0);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.sheet")).toBeHidden();
    await samplePlays(page, posts, touch, 0);
  });

  test("the demo's AI not answering (no key yet, or switched off): the line says so, and the samples still play", async ({ page }, testInfo) => {
    const touch = isTouch(testInfo);
    const posts = await aiOn(page, { status: 404 });
    await page.goto("/?try-it");
    await expect(page.getByRole("region", { name: "Edit mode demo" }).getByText("No changes yet")).toBeVisible();
    const dlg = await openAsk(page, headline(page), touch);
    const why = "The demo's AI isn't available right now. You can still try the samples.";
    await expect(dlg.getByText(why, { exact: true })).toBeVisible();
    await sendsNothing(page, dlg, why, "Asking isn't available right now.", posts, touch, 0);
    await axeClean(page);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.sheet")).toBeHidden();
    await samplePlays(page, posts, touch, 0);
  });
});
