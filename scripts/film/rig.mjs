// The signed-in owner of the film set, in a browser: the set's built pages from its own server, and every /owner request answered by the real
// Worker routes over the tests' owner rig (worker/editor/edit-mode-rig.ts) on the bakery's files. The ask box's replies are the kept answers of a
// real model (kept.json); an ask with no kept answer stops the take.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { casesOf, kept } from "./kept.mjs";
import { PAGES, SET } from "./set.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const load = (path) => import(pathToFileURL(join(root, path)).href);
/** The owner's files where no ask is made: photographs of this site's bakery sample. Where one is, the files are the ones the kept request lists (makeBakery). */
export const ROLL = ["rye-loaves", "pastry-box", "morning-bun", "hero-case"];

/** The description of the photograph that is swapped (set.mjs puts it in the example picture's place). */
const ALTS = { "A pale blue vase beside a blue pear and a rust-red pear on a table": "Hands shaping dough beside a rolling pin and eggs" };

/** The rig for one state of the page (set.mjs, PAGES), its clock at `now` (ISO). `answers` are ids of kept.json, in the order they are asked. */
export async function makeOwner(state, { now, answers = [], nudges = false }) {
  const { anthropicReply, makeOwnerRig, accessToken, askTextOf, RIG_SITE } = await load("worker/editor/edit-mode-rig.ts");
  const { bakeryFiles } = await load("tests/asks/bakery.ts");
  const { JPEG, pdfBytes } = await load("worker/editor/uploads-test-support.ts");
  const pieces = readFileSync(join(SET, "out/_sections/pieces.json"));
  const assets = { fetch: async (request) => (new URL(request.url).pathname === "/_sections/pieces.json" ? new Response(pieces, { headers: { "content-type": "application/json" } }) : new Response("not found", { status: 404 })) };
  const files = bakeryFiles(PAGES[state]);
  // Where no ask is made, the pictures' descriptions are of the photographs the set shows (an ask's request has to stay as it was answered).
  if (answers.length === 0) for (const [path, text] of Object.entries(files)) if (typeof text === "string") files[path] = Object.entries(ALTS).reduce((all, [was, is]) => all.replaceAll(was, is), text);
  const rig = await makeOwnerRig(files, { ai: {}, bare: true, now, site: { tryIt: true }, assets, ...(nudges ? { nudges: { country: "US" } } : {}) });
  if (answers.length > 0) {
    for (const name of ["the new oven", "shop front", "counter", "bread shelf"]) await rig.t.store.add(JPEG, `${name}.jpg`);
    await rig.t.store.add(pdfBytes(), "cake menu.pdf");
  } else for (const name of ROLL) await rig.t.store.add(readFileSync(join(root, `public/images/demos/bakery/${name}.webp`)), `${name}.webp`);
  for (const { ask, calls } of answers.map((id) => kept[id])) for (const { answer } of calls) {
    rig.queue.push((body) => {
      if (askTextOf(body) !== ask) throw new Error(`The film asked ${JSON.stringify(askTextOf(body))}, which is not the kept ask ${JSON.stringify(ask)}.`);
      return anthropicReply(answer.map((call, at) => ({ type: "tool_use", id: `toolu_${at}`, name: call.name, input: call.input })), "tool_use");
    });
  }
  return { rig, accessToken, site: RIG_SITE };
}

/** Stops the take unless every call of the ask was sent word for word as the request its kept answer was given to. */
export async function sameRequest(rig, id) {
  const { requestOf } = await load("tests/asks/judge.ts");
  const cases = await casesOf(id);
  if (rig.requests.length !== cases.length) throw new Error(`The film's ask ${id} was sent as ${rig.requests.length} requests, not ${cases.length}.`);
  for (const [step, entry] of cases.entries()) {
    const wanted = await requestOf(entry);
    for (const part of ["system", "messages", "tools"]) if (JSON.stringify(rig.requests[step][part]) !== JSON.stringify(wanted[part])) throw new Error(`The film's ask ${id} (${entry.kind}) was not sent as the kept one: its ${part} differ.`);
  }
}

/**
 * Sends the page's /owner requests to the rig, and returns what says how many are on their way. `upload` is the file the owner picks: the browser
 * hands a route an upload without its bytes, so the request is written again from the file, and its picture is served back as the file itself
 * (the rig's image service is a stand-in that makes no pictures). `gate(path)` may give a promise that an answer waits for: a take uses it to
 * let an answer arrive on the beat, as a network would let it arrive some time after the tap.
 */
export async function routeOwner(page, { rig, accessToken, site }, { upload, gate = () => null } = {}) {
  let open = 0;
  await page.route("**/owner/**", async (route) => {
    open += 1;
    try {
      const request = route.request();
      const url = new URL(request.url());
      const headers = Object.fromEntries(Object.entries(request.headers()).filter(([name]) => !["host", "content-length", "origin", "referer", "sec-fetch-site"].includes(name)));
      headers["cf-access-jwt-assertion"] = await accessToken();
      const read = ["GET", "HEAD"].includes(request.method());
      if (!read) Object.assign(headers, { origin: site, "sec-fetch-site": "same-origin" });
      let body = read ? undefined : (request.postDataBuffer() ?? undefined);
      const boundary = /boundary=(.+)$/.exec(headers["content-type"] ?? "")?.[1];
      if (upload && boundary && url.pathname === "/owner/uploads") body = Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="photo.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`), upload, Buffer.from(`\r\n--${boundary}--\r\n`)]);
      const response = await rig.handle(new Request(`${site}${url.pathname}${url.search}`, { method: request.method(), headers, ...(body ? { body: new Uint8Array(body) } : {}) }));
      const wait = gate(url.pathname);
      if (wait) {
        open -= 1;
        await wait;
        open += 1;
      }
      if (upload && response.headers.get("content-type")?.startsWith("image/")) return void (await route.fulfill({ status: 200, contentType: "image/jpeg", body: upload }));
      const out = {};
      response.headers.forEach((value, name) => void (["set-cookie", "content-length"].includes(name) || (out[name] = value)));
      await route.fulfill({ status: response.status, headers: out, body: Buffer.from(await response.arrayBuffer()) });
    } finally {
      open -= 1;
    }
  });
  return () => open;
}
