import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { siteConfig } from "../site.config.ts";
import { asksFor, gatherGuideData, homeHeadline, shotsIn } from "./handoff/guide-data.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

function fixture(extra = {}) {
  const dir = mkdtempSync(join(tmpdir(), "guide-data-"));
  const content = join(dir, "src/content");
  mkdirSync(join(content, "pages"), { recursive: true });
  mkdirSync(join(content, "forms"), { recursive: true });
  mkdirSync(join(dir, "public/brand"), { recursive: true });
  const put = (path, value) => writeFileSync(join(content, path), JSON.stringify(value));
  put("pages/home.json", { path: "/", title: "Home", status: "live", blocks: [{ type: "hero", content: { title: "Fresh bread, baked at dawn" } }] });
  put("pages/about.json", { path: "/about", title: "About us | Bakery", status: "live", menu: { label: "About" }, blocks: [] });
  put("pages/old.json", { path: "/old", title: "Old", status: "archived", blocks: [] });
  put("forms/contact.json", { name: "Contact form", status: "live" });
  put("business.json", { name: "Dawn Bakery" });
  put("brand.json", { colors: { ink: "#111111", green: "#226633", tint: "#eef5ee", line: "#cccccc" }, logo: { src: "/brand/logo.svg", alt: "Dawn Bakery logo" } });
  put("handoff.json", JSON.parse(JSON.stringify(extra.handoff ?? { plan: "standard", fee: null, plans: { standard: { name: "Standard", price: "$17 a month", lines: ["Hosting", "100 AI credits a month"] } }, both: ["Grant answers within two business days."], from: { name: "Grant Huston", business: "Huston Logic" } })));
  writeFileSync(join(dir, "public/brand/logo.svg"), "<svg xmlns='http://www.w3.org/2000/svg'/>");
  return dir;
}
const config = { ...siteConfig, business: { name: "Dawn Bakery" }, domain: { ...siteConfig.domain, url: "https://dawn.test" } };

test("the pages, headline, name and address come from the site's files", () => {
  const data = gatherGuideData({ root: fixture(), siteConfig: config });
  assert.equal(data.name, "Dawn Bakery");
  assert.equal(data.host, "dawn.test");
  assert.deepEqual(data.pages.map((page) => page.path), ["/", "/about"]);
  assert.equal(data.pages[1].name, "About");
  assert.equal(data.headline, "Fresh bread, baked at dawn");
  assert.deepEqual(data.missing, []);
  assert.equal(data.credits, 100);
});

test("the three asks are written from the site", () => {
  const data = gatherGuideData({ root: fixture(), siteConfig: config });
  assert.match(data.asks.small.say, /It says: Fresh bread, baked at dawn/);
  assert.equal(data.asks.medium.say, "Make the About page friendlier.");
  assert.match(data.asks.big.say, /online booking/);
  assert.match(asksFor({ headline: "", pages: [], booking: {}, payments: null, aiOn: false }).big.say, /gift cards/);
  assert.equal(homeHeadline({ blocks: [] }), "");
  assert.equal(homeHeadline({ blocks: [{ content: { line1: "For the parts of the job", line2: "you never signed up for." } }] }), "For the parts of the job you never signed up for.");
});

test("the logo is a site path in the site copy and a data address in the portable copy", () => {
  const dir = fixture();
  assert.equal(gatherGuideData({ root: dir, siteConfig: config }).brand.logo.src, "/brand/logo.svg");
  assert.match(gatherGuideData({ root: dir, siteConfig: config, target: "portable" }).brand.logo.src, /^data:image\/svg\+xml;base64,/);
  assert.equal(gatherGuideData({ root: dir, siteConfig: config }).brand.palette.accent, "#226633");
});

test("what is off is read from the settings", () => {
  const askOff = { ...config, editor: { ...config.editor, editMode: { ...config.editor.editMode, ai: { ...config.editor.editMode.ai, enabled: false } } } };
  const data = gatherGuideData({ root: fixture(), siteConfig: askOff });
  assert.equal(data.on.booking, false);
  assert.equal(data.on.payments, false);
  assert.equal(data.on.askBox, false);
  assert.deepEqual(data.forms, [{ id: "contact", name: "Contact form" }]);
});

test("blank facts and placeholders are listed, never thrown", () => {
  const dir = fixture({ handoff: { plan: "" } });
  const data = gatherGuideData({ root: dir, siteConfig: { ...siteConfig, domain: { ...siteConfig.domain, url: "https://example.com" } } });
  assert.ok(data.missing.includes("The site's address (domain.url)"));
  assert.ok(data.missing.includes("Which plan the client is on"));
});

test("the real template folder gathers", () => {
  const data = gatherGuideData({ root, siteConfig });
  assert.ok(data.pages.length > 0);
  // A site may leave the plan blank in src/content/handoff.json (this one does until its owner fills it): then the guide is a draft.
  const committed = JSON.parse(readFileSync(join(root, "src/content/handoff.json"), "utf8"));
  if (committed.plan !== "") assert.equal(data.facts.draft, false);
  else assert.ok(data.facts.draft && data.missing.includes("Which plan the client is on"));
  assert.deepEqual(shotsIn(join(root, "no-such-folder")), []);
});

test("a page is named by its menu name, else its SEO title without the business name ending", async () => {
  const { pageName } = await import("./handoff/guide-data.mjs");
  assert.equal(pageName({ path: "/about-us", title: "About Dylan | Structural Integrity Engineering" }), "About Dylan");
  assert.equal(pageName({ path: "/x", title: "Services — Example Co" }), "Services");
  assert.equal(pageName({ path: "/x", title: "Plain title", menu: { label: "Menu name" } }), "Menu name");
  assert.equal(pageName({ path: "/x", title: "" }), "/x");
});

test("the home page is named Home, and sample sites are not the owner's pages", async () => {
  const { pageName } = await import("./handoff/guide-data.mjs");
  assert.equal(pageName({ path: "/", title: "Anything | Business", menu: { label: "Say hello" } }), "Home");
  const dir = fixture();
  writeFileSync(join(dir, "src/content/pages/demos--sample.json"), JSON.stringify({ path: "/demos/sample", title: "A sample", status: "live", demo: { id: "sample" }, blocks: [] }));
  const data = gatherGuideData({ root: dir, siteConfig: config });
  assert.ok(!data.pages.some((page) => page.path.startsWith("/demos/")), "no sample site is listed");
  assert.ok(data.pages.some((page) => page.path === "/about"));
});
