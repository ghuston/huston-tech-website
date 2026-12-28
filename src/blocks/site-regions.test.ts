import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { closingHeadline } from "../site-blocks/closing-call/headline.ts";
import { OPENS_WITH_H1 } from "../site-blocks/demos/opening.ts";
import { registry } from "./definitions.ts";
import { regionHeading } from "./region-heading.ts";

// The library's own blocks have this check in sequence.test.ts; these are this site's sections, the sample sites' included.
const folder = fileURLToPath(new URL("../site-blocks/", import.meta.url));
const files = readdirSync(folder, { recursive: true }).map(String);

describe("this site's sections and the names of their regions", () => {
  /** The words of the element a section takes its name from: the one with the id its aria-labelledby gives, by the fields it is marked with. */
  const nameOf = (source: string, content: Record<string, unknown>, label: string): string => {
    const id = label === "labelId" ? "{headingId}" : (/^labelId === undefined \? undefined : ("[a-z-]+")$/.exec(label)?.[1] ?? "");
    const from = id === "" ? -1 : source.indexOf(` id=${id}`);
    assert.ok(from >= 0, `no element has the id that names the section (aria-labelledby={${label}}): write {labelId}, or {labelId === undefined ? undefined : "its-id"}`);
    const element = source.slice(from).split(/<\/(?:h[1-6]|Heading)>|\/>/)[0];
    return [...element.matchAll(/field\("\/([A-Za-z0-9]+)"\)/g)].map(([, name]) => String(content[name] ?? "")).join(" ").toLowerCase();
  };

  it("the words that name a section are the ones counted as taken, and a section that names none says so (noRegion)", () => {
    let named = 0;
    for (const path of files.filter((name) => name.endsWith("definition.ts"))) {
      const type = /\btype: "([a-z0-9-]+)"/.exec(readFileSync(join(folder, path), "utf8"))?.[1] ?? "";
      const def = registry.find((one) => one.type === type);
      assert.ok(def, `${path}: no registered block of the type ${type}`);
      const component = readdirSync(join(folder, dirname(path))).find((name) => name.endsWith("Block.tsx"));
      assert.ok(component, `${path}: no component beside it`);
      const source = readFileSync(join(folder, dirname(path), component), "utf8");
      const content = def.example as Record<string, unknown>;
      const counted = regionHeading({ type, content }, def, {});
      // The block's own section is the first; one inside it has a rule of its own (the bakery's menu).
      const label = /<section\b[^>]*?aria-labelledby=(?:\{([^}]*)\}|("[^"]*"))/.exec(source);
      if (label === null) {
        assert.equal(counted, "", `${type}: its component names no <section>, so set noRegion: true in its definition.ts`);
        continue;
      }
      assert.equal(label[2], undefined, `${type}: aria-labelledby=${label[2]} names the section even when a section above has the same heading: use labelId`);
      assert.notEqual(counted, "", `${type}: its component names a <section>, but no words are counted for it: take noRegion off, or set regionName in its definition.ts`);
      assert.equal(counted, nameOf(source, content, label[1]), `${type}: the words counted are not the ones that name its section`);
      named += 1;
    }
    assert.ok(named > 60, `only ${named} named sections were looked at`);
  });
  it("a sample site's page tells a block when its heading repeats, and leaves out what the owner hid", () => {
    const demo = readFileSync(join(folder, "demos/DemoPage.tsx"), "utf8");
    assert.match(demo, /\bpageSequence\(page\.blocks\b/);
    assert.match(demo, /repeats=\{repeats\}/);
  });
  it("a sample site's page knows which sections can be its H1: the ones whose component reads `primary`", () => {
    const reads = files.filter((name) => /^demos\/.*Block\.tsx$/.test(name) && /\bprimary\b/.test(readFileSync(join(folder, name), "utf8")));
    const types = reads.map((name) => /\btype: "([a-z0-9-]+)"/.exec(readFileSync(join(folder, dirname(name), "definition.ts"), "utf8"))?.[1]);
    assert.deepEqual([...OPENS_WITH_H1].sort(), types.sort());
  });
  it("the closing call draws the words it has, and no heading when an owner emptied them all", () => {
    assert.deepEqual(closingHeadline({ line1: "One", line2: "Two" }), { voices: 2, line1: "One", line2: "Two" });
    assert.deepEqual(closingHeadline({ heading: "Ready?" }), { voices: 1, pointer: "/heading", text: "Ready?" });
    assert.deepEqual(closingHeadline({ line1: "One" }), { voices: 1, pointer: "/line1", text: "One" });
    assert.deepEqual(closingHeadline({ line2: "Two" }), { voices: 1, pointer: "/line2", text: "Two" });
    assert.equal(closingHeadline({}), null);
  });
});
