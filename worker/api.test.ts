// The /api dispatch (worker/api.ts) with this site's real settings: the site's own contact form and forms route answer
// their paths, and every route of the template's Worker that this site keeps off answers 404 without reading or writing.
import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { TIMES_PATH, CHECKOUT_PATH, RELEASE_PATH, CONFIRM_PATH, GIFT_CERTIFICATE_PATH } from "../src/booking/api.ts";
import { apiRoute, handleApi, VISIT_PATH } from "./api.ts";
import { TRY_IT_ASK_PATH } from "./editor/edit-mode/try-it/contract.ts";
import { CHECKOUT_PATH as GIFT_CHECKOUT, CONFIRM_PATH as GIFT_CONFIRM, WEBHOOK_PATH } from "./gift-cards/routes.ts";

const SITE = "https://hustonlogic.com";
const realFetch = globalThis.fetch;
const calls: string[] = [];

afterEach(() => {
  globalThis.fetch = realFetch;
  calls.length = 0;
});

/** Production env with every secret and binding present: an off route must still refuse, whatever is set. */
const env = {
  SITE_ENV: "production",
  RESEND_API_KEY: "re_test",
  TURNSTILE_SECRET_KEY: "ts_test",
  GOOGLE_SERVICE_ACCOUNT_KEY: "{}",
  GOOGLE_SHEET_ID: "sheet",
  INTAKE_SECRET: "intake",
  STRIPE_SECRET_KEY: "sk_test",
  STRIPE_WEBHOOK_SECRET: "whsec_test",
  TRY_IT_ANTHROPIC_API_KEY: "sk-ant-test",
  CONTACT_RATE_LIMIT: { limit: async () => ({ success: true }) },
} as unknown as Parameters<typeof handleApi>[1];

const post = (path: string): Request =>
  new Request(`${SITE}${path}`, {
    method: "POST",
    headers: { origin: SITE, "content-type": "application/json", "sec-fetch-site": "same-origin" },
    body: JSON.stringify({ name: "Ada", email: "ada@example.org", message: "Hello", path: "/", ask: "Change the title" }),
  });

describe("apiRoute", () => {
  test("the questionnaire's routes are this site's", async () => {
    for (const path of ["/api/start/begin", "/api/start/entry", "/api/start/files-done"]) assert.equal(apiRoute(path), "site-start", path);
    assert.equal(apiRoute("/api/starting"), "template");
    // Reached through the dispatch: another route's body is refused by the questionnaire, and nothing is called.
    globalThis.fetch = (async (input: RequestInfo | URL) => (calls.push(String(input)), new Response("{}"))) as typeof fetch;
    const response = await handleApi(post("/api/start/begin"), env);
    assert.equal(response.status, 400);
    assert.deepEqual(calls, []);
  });

  test("the site's contact form and forms route keep their paths; /api/visit is off; the rest is the template's", () => {
    assert.equal(apiRoute("/api/contact"), "site-contact");
    assert.equal(apiRoute("/api/forms/contact"), "site-forms");
    assert.equal(apiRoute("/api/forms/quote"), "site-forms");
    assert.equal(apiRoute(VISIT_PATH), "not-found");
    for (const path of [TRY_IT_ASK_PATH, GIFT_CHECKOUT, GIFT_CONFIRM, WEBHOOK_PATH, TIMES_PATH, CHECKOUT_PATH, RELEASE_PATH, CONFIRM_PATH, GIFT_CERTIFICATE_PATH, "/api/nothing"]) {
      assert.equal(apiRoute(path), "template", path);
    }
  });
});

describe("handleApi with this site's settings: no off route accepts anything", () => {
  const offPaths = [VISIT_PATH, TRY_IT_ASK_PATH, GIFT_CHECKOUT, GIFT_CONFIRM, WEBHOOK_PATH, TIMES_PATH, CHECKOUT_PATH, RELEASE_PATH, CONFIRM_PATH, GIFT_CERTIFICATE_PATH, "/api/nothing", "/api/forms/quote", "/api/forms/booking", "/api/forms/no-such-form"];
  for (const path of offPaths) {
    test(`POST ${path} is a 404 and calls nothing`, async () => {
      globalThis.fetch = (async (input: RequestInfo | URL) => {
        calls.push(String(input));
        return new Response("{}", { status: 200 });
      }) as typeof fetch;
      const response = await handleApi(post(path), env);
      assert.equal(response.status, 404, path);
      assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
      assert.deepEqual(calls, [], `${path} made a network call`);
    });
  }
});
