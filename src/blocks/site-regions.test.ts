import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { registry } from "./definitions.ts";

// The library's own blocks have this check in sequence.test.ts; these are this site's sections, the sample sites' included.
const folder = fileURLToPath(new URL("../site-blocks/", import.meta.url));
const files = readdirSync(folder, { recursive: true }).map(String);

describe("this site's sections and the names of their regions", () => {
  it("one with a heading and no named section says so in its definition, so its words never count as a name taken", () => {
    let seen = 0;
    for (const path of files.filter((name) => name.endsWith("definition.ts"))) {
      const type = /\btype: "([a-z0-9-]+)"/.exec(readFileSync(join(folder, path), "utf8"))?.[1];
      const def = registry.find((one) => one.type === type);
      assert.ok(def, `${path}: no registered block of the type ${type}`);
      if (!["heading", "title", "headline"].some((name) => name in def.fields)) continue;
      const component = readdirSync(join(folder, dirname(path))).find((name) => name.endsWith("Block.tsx"));
      assert.ok(component, `${path}: no component beside it`);
      const named = /labelId/.test(readFileSync(join(folder, dirname(path), component), "utf8"));
      assert.equal(def.noRegion === true, !named, `${type}: set noRegion: true in its definition.ts exactly when its component gives no <section> the name labelId`);
      seen += 1;
    }
    assert.ok(seen > 30, `only ${seen} were looked at`);
  });
  it("a sample site's page tells a block when its heading repeats, and leaves out what the owner hid", () => {
    const demo = readFileSync(join(folder, "demos/DemoPage.tsx"), "utf8");
    assert.match(demo, /\bpageSequence\(page\.blocks\b/);
    assert.match(demo, /repeats=\{repeats\}/);
  });
});
