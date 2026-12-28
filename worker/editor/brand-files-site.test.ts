import assert from "node:assert/strict";
import { test } from "node:test";
import { FONTS_PATH } from "../../src/brand/generated.ts";
import { fontsModule } from "../../src/brand/fonts.ts";
import { buildEditorConfig, type WorkerSiteConfig } from "../config.ts";
import { seedSite } from "./test-support.ts";
import { aiApp, makeUploadsEditor } from "./uploads-test-support.ts";
import { siteConfig } from "../../site.config.ts";

// This site preloads its accent font (site.config.ts preloadAccentFont). check:config compares src/lib/fonts.ts with what
// `npm run sync:config` writes, option included, so the file the editor commits with a new font must be that same file.

test("the editor's config carries the site's preloadAccentFont", () => {
  assert.equal(buildEditorConfig(siteConfig as unknown as WorkerSiteConfig).preloadAccentFont, siteConfig.preloadAccentFont);
  assert.equal(buildEditorConfig({ ...(siteConfig as unknown as WorkerSiteConfig), preloadAccentFont: undefined }).preloadAccentFont, false);
});

test("a published font change writes the fonts file the site's own generator would write", async () => {
  for (const preloadAccentFont of [true, false]) {
    const t = makeUploadsEditor({ github: seedSite(), config: { preloadAccentFont } });
    const ai = aiApp(t);
    const proposed = await ai("propose_change", { summary: "New heading font", operations: [{ op: "set_font", role: "display", font: "manrope" }] });
    assert.ok(!proposed.isError, proposed.text);
    const id = (proposed.data as { proposal_id: string }).proposal_id;
    assert.ok(!(await ai("preview_change", { proposal_id: id })).isError);
    const published = await ai("publish_change", { proposal_id: id, owner_confirmation: "Yes, publish it" });
    assert.ok(!published.isError, published.text);
    const pull = t.github.pulls[t.github.pulls.length - 1];
    const brand = JSON.parse(t.github.filesOn(pull.headSha)["src/content/brand.json"]) as { fonts: Parameters<typeof fontsModule>[0] };
    assert.equal(brand.fonts.display, "manrope");
    assert.equal(t.github.filesOn(pull.headSha)[FONTS_PATH], fontsModule(brand.fonts, { preloadAccent: preloadAccentFont }));
  }
});
