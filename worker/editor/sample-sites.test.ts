// A sample site's page (docs/demos.md) is a made-up business on this site: a page file with a `demo` key. The signed-in owner can change its
// words, but this site's own facts, voice, hours, questions and "everywhere" never mix with it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { EditStateData, SamePlace } from "./edit-mode/drafts.ts";
import { accessToken, makeOwnerRig, RIG_SITE, toolReply, userMessageOf } from "./edit-mode-rig.ts";
import { seedSite } from "./test-support.ts";
import { OWNER, makeUploadsEditor } from "./uploads-test-support.ts";

const owner = { email: OWNER };
const file = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
const page = (path: string, heading: string, demo?: string) =>
  file({ path, title: `The page at ${path}`, description: `The page of the shop at ${path}, with enough words here to describe it in search results.`, status: "live", ...(demo ? { demo } : {}), blocks: [{ type: "hero", content: { title: "Things done well" } }, { type: "prose", content: { heading, paragraphs: [{ text: "Come in." }] } }] });
const files = {
  "src/content/pages/home.json": page("/", "Book now"),
  "src/content/pages/demos--bakery.json": page("/demos/bakery", "Book now", "bakery"),
  "src/content/pages/demos--fitness.json": page("/demos/fitness", "Book now", "fitness"),
  "src/content/pages/shop.json": page("/shop", "Book now"),
  "src/content/business.json": file({ name: "Ridgeline", phone: "555 0142", email: "", address: [], hours: null, social: [], listings: [], staffedLocation: false }),
};
const HEADING = "/blocks/1/content/heading";

test("the same words elsewhere: this site's pages find each other, and a sample site finds only itself", async () => {
  const t = makeUploadsEditor({ github: seedSite(files), config: { editMode: true } });
  const places = async (from: string, value: string) => ((await t.editor.editSame(owner, { value, page: from, pointer: HEADING })).data as { places: SamePlace[] }).places.map((place) => place.page);
  assert.deepEqual(await places("/", "Book now"), ["/shop"]);
  assert.deepEqual(await places("/demos/bakery", "Book now"), []);
  assert.deepEqual(await places("/demos/bakery", "555 0142"), [], "the site's own phone number is not the sample's");
  assert.deepEqual(await places("/shop", "555 0142"), ["settings:business"]);
});

test("an ask on a sample site's page carries none of this site's facts, and no day-off tool; on the site's own page it does", async () => {
  for (const [path, own] of [["/", true], ["/demos/bakery", false]] as const) {
    const rig = await makeOwnerRig(files, { ai: {}, strictKv: true });
    rig.queue.push(() => toolReply("cannot_do_here", { reason: "Not here." }));
    const send = async (method: string, at: string, body?: unknown) =>
      rig.handle(new Request(`${RIG_SITE}${at}`, { method, headers: { "Cf-Access-Jwt-Assertion": await accessToken(), Origin: RIG_SITE, "Sec-Fetch-Site": "same-origin", "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }));
    const state = (await (await send("GET", `/owner/edit/state?path=${encodeURIComponent(path)}`)).json()) as EditStateData;
    assert.equal(state.madeUp, own ? undefined : true);
    assert.equal((await send("POST", "/owner/edit/ask", { page: path, block: null, ask: "Please change the headline." })).status, 200);
    const sent = rig.requests[0];
    assert.ok(sent);
    assert.equal(userMessageOf(sent).includes("Ridgeline"), own);
    assert.equal(userMessageOf(sent).includes("<today>"), own);
    assert.equal(JSON.stringify(sent).includes("special_hours"), own);
  }
});
