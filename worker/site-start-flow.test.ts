// The two halves of the questionnaire, joined, on the real questions: the Sheet row, and one client's whole visit through
// the real routes. Fake storage and mocked fetch only: nothing leaves the machine and no mail is sent.
import assert from "node:assert/strict";
import { test } from "node:test";
import { startQuestions } from "../src/content/start.ts";
import { cleanAnswers } from "../src/lib/start-answers.ts";
import { WHO } from "./site-start-fake.ts";
import { sheetRow } from "./site-start-mail.ts";

/** The eleven columns, A to K (spec section 6). */
const PHONE = 5;
const SITE_NOW = 6;

const row = (raw: unknown): string[] =>
  sheetRow({ at: "2027-01-01T00:00:00.000Z", event: "Submitted", who: WHO, questions: startQuestions, answers: cleanAnswers(startQuestions, raw), brief: "brief", version: 1, mode: "production" });

test("on the real questions, the phone and the current site land in their columns", () => {
  const raw = {
    website: { pick: "yes", more: { address: "acme.example" } },
    online: [{ where: ["instagram"], link: "instagram.com/acme" }],
    facts: { fields: { name: "Acme Roofing LLC", phone: "555-0100" } },
  };
  const cells = row(raw);
  assert.equal(cells.length, 11);
  assert.equal(cells[PHONE], "555-0100");
  assert.equal(cells[SITE_NOW], "acme.example");
  // An address left in a box the pick no longer shows is not their site.
  assert.equal(row({ website: { pick: "no", more: { address: "old.example" } } })[SITE_NOW], "");
});
