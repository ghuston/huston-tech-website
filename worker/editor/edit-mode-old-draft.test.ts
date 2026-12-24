// A draft an owner saved before build 12 (fixtures/draft-before-build-12.json, written by the editor as it was on hustonlogic.com until
// then) still opens, publishes and undoes; where the page has changed under it, the owner is told in plain words.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { DEFAULT_UPLOADS } from "../config.ts";
import { ownerKey } from "./owner-id.ts";
import { seedSite } from "./test-support.ts";
import { makeUploadsEditor, OWNER, type UploadsEditor } from "./uploads-test-support.ts";

const old = JSON.parse(readFileSync(new URL("./fixtures/draft-before-build-12.json", import.meta.url), "utf8")) as { draft: unknown; history: unknown; count: number };
const owner = { email: OWNER };
const help = (title: string): string =>
  JSON.stringify({
    path: "/help",
    title: "Help",
    description: "Answers to the questions people ask the most, and what happens after you get in touch.",
    status: "live",
    menu: { label: "Help", order: 5, places: ["header"] },
    blocks: [
      { type: "hero", content: { title, eyebrow: "Answers" } },
      { type: "faq", content: { heading: "Questions", items: [1, 2, 3].map((n) => ({ question: `Question ${n}?`, answer: `Answer ${n}.` })) } },
      { type: "steps", content: { heading: "What happens next", steps: [1, 2, 3].map((n) => ({ lead: `Step ${n}.`, body: `Do the ${n} thing.` })) } },
    ],
  }, null, 2) + "\n";

async function withOldDraft(title = "Help"): Promise<UploadsEditor> {
  const t = makeUploadsEditor({ github: seedSite({ "src/content/pages/help.json": help(title) }), config: { uploads: { ...DEFAULT_UPLOADS, enabled: true } } });
  const key = await ownerKey(OWNER);
  const kv = t.kv.asNamespace();
  await kv.put(`editdraft:${key}`, JSON.stringify(old.draft));
  await kv.put(`edithist:${key}`, JSON.stringify(old.history));
  return t;
}

test("an old draft opens with every change listed, passes its review and can be undone", async () => {
  const t = await withOldDraft();
  const now = await t.editor.editState(owner, "/help");
  assert.equal(now.data?.draft.count, old.count, now.text);
  assert.equal(now.data?.draft.edits.find((edit) => edit.pointer === "/blocks/0/content/title")?.value, "Help, plainly");
  assert.ok((now.data?.draft.changes?.length ?? 0) > 0);
  for (const row of now.data?.draft.changes ?? []) assert.ok(row.text !== "" && !/undefined|null/.test(row.text), row.text);
  const review = await t.editor.editReview(owner);
  assert.notEqual(review.isError, true, review.text);
  const undone = await t.editor.editHistory(owner, "undo");
  assert.notEqual(undone.isError, true, undone.text);
  assert.equal((await t.editor.editState(owner, "/help")).data?.draft.count, old.count - 1);
});

test("where the page changed under an old draft, the draft still opens and the review says plainly what to do", async () => {
  const t = await withOldDraft("Help, as the new version words it");
  const now = await t.editor.editState(owner, "/help");
  assert.ok(now.data, now.text);
  const review = await t.editor.editReview(owner);
  assert.match(JSON.stringify(review), /has changed since you edited it\. Open Your changes, tap Discard all changes/);
  const gone = await t.editor.editDiscard(owner);
  assert.notEqual(gone.isError, true, gone.text);
  assert.equal((await t.editor.editState(owner, "/help")).data?.draft.count, 0);
});
