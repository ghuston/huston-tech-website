import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CONTACT_PATH, REQUIRED_LIVE, RESERVED_PATHS, THANKS_PATH } from "./schema.ts";
import type { Fields } from "./schema.ts";
import { validateFields, validatePages, validateRegistry } from "./validate.ts";
import type { Context } from "./validate.ts";
import type { AnyBlockDefinition } from "./schema.ts";

const repo = { imageExists: () => true, fileExists: () => true };
const ctx: Context = { repo, pages: null };
const archivedCtx: Context = {
  repo,
  pages: new Map([
    ["/old", { status: "archived", anchors: new Set<string>() }],
    ["/contact", { status: "live", anchors: new Set<string>() }],
  ]),
};
const SPOTIFY = "https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk";

const run = (fields: Fields, value: unknown, c: Context = ctx) => validateFields(fields, value, "item.json", c);
const has = (problems: string[], text: string) => assert.ok(problems.some((p) => p.includes(text)), `${text} in ${JSON.stringify(problems)}`);

describe("date field", () => {
  const fields: Fields = { when: { kind: "date", label: "Date" } };
  it("takes a real YYYY-MM-DD date", () => {
    assert.deepEqual(run(fields, { when: "2026-02-28" }), []);
    assert.deepEqual(run(fields, { when: "2028-02-29" }), []);
  });
  it("refuses other shapes and dates that do not exist", () => {
    for (const bad of ["2026-2-3", "2026-02-30", "2026-13-01", "Feb 3 2026", "2026-02-03T10:00:00Z", 20260203, null]) {
      has(run(fields, { when: bad }), "when");
    }
    has(run(fields, { when: "2027-02-29" }), "not a real date");
  });
});

describe("number field", () => {
  const fields: Fields = { order: { kind: "number", label: "Order", min: 0, max: 999 } };
  it("takes whole numbers from min to max", () => {
    for (const ok of [0, 5, 999]) assert.deepEqual(run(fields, { order: ok }), []);
  });
  it("refuses fractions, out-of-range values, text and NaN", () => {
    for (const bad of [-1, 1000, 1.5, "5", Number.NaN, Infinity]) has(run(fields, { order: bad }), "order");
    has(run(fields, { order: 1000 }), "at most 999");
    has(run(fields, { order: -1 }), "at least 0");
    has(run(fields, { order: 1.5 }), "whole number");
  });
});

describe("audio field", () => {
  const fields: Fields = { url: { kind: "audio", label: "Episode" } };
  it("takes an allowed episode address", () => {
    assert.deepEqual(run(fields, { url: SPOTIFY }), []);
  });
  it("refuses a show, another site and non-text, naming the allowed sites", () => {
    has(run(fields, { url: "https://open.spotify.com/show/4rOoJ6Egrf8K2IrywzwOMk" }), "Spotify");
    has(run(fields, { url: "https://example.com/a.mp3" }), "Apple Podcasts");
    has(run(fields, { url: 5 }), "must be");
  });
});

describe("body field", () => {
  const fields: Fields = { body: { kind: "body", label: "Body", maxParts: 200, maxChars: 40000 } };
  const para = (text: unknown) => ({ type: "paragraph", text });
  const body = (parts: unknown, c: Context = ctx) => run(fields, { body: parts }, c);

  it("takes every part type", () => {
    assert.deepEqual(
      body([
        { type: "heading", level: 2, text: "A heading" },
        { type: "heading", level: 3, text: "A smaller heading" },
        para("Plain **bold** text and [[a placeholder]]."),
        para(["See ", { text: "the contact page", href: "/contact" }, " or ", { text: "our site", href: "https://example.com/a" }, "."]),
        { type: "list", style: "bullet", items: ["One", ["Two with ", { text: "a link", href: "/contact" }]] },
        { type: "list", style: "number", items: ["First"] },
        { type: "quote", text: "A quote", source: "Someone" },
        { type: "quote", text: "A quote without a source" },
        { type: "photo", image: { src: "/images/examples/window-light.jpg", alt: "Light through a window" }, caption: "A caption" },
        { type: "photo", image: { src: "/images/examples/window-light.jpg", alt: "Light through a window", focus: "top" } },
      ]),
      [],
    );
  });

  it("takes photo slots, figures and charts", () => {
    const chart = { type: "chart", title: "Chart", bars: [{ label: "A", value: 32.5 }, { label: "B", value: 0 }], summary: "A is bigger.", source: { text: "Someone 2026", href: "https://example.com/x" } };
    assert.deepEqual(
      body([
        { type: "photo", slot: "blog/late-night-search", caption: "A caption" },
        { type: "figures", items: [{ value: "73%", label: "of people", source: "BrightLocal" }, { value: "1,200", label: "other" }] },
        chart,
        { ...chart, unit: "%", source: { text: "No link" } },
      ]),
      [],
    );
  });

  it("counts the characters of each part type toward the body total", () => {
    const small = { body: { kind: "body", label: "Body", maxParts: 10, maxChars: 30 } } as unknown as Fields;
    const check = (parts: unknown) => run(small, { body: parts });
    // figures: value + label + source = 3 + 20 + 10 = 33
    has(check([{ type: "figures", items: [{ value: "73%", label: "x".repeat(20), source: "y".repeat(10) }] }]), "characters in all");
    // chart: title + summary + label + source.text = 10 + 10 + 5 + 8 = 33
    has(check([{ type: "chart", title: "t".repeat(10), bars: [{ label: "a".repeat(5), value: 1 }, { label: "", value: 2 }], summary: "s".repeat(10), source: { text: "u".repeat(8) } }]), "characters in all");
    // a slot photo counts its caption only
    assert.deepEqual(check([{ type: "photo", slot: "blog/one", caption: "c".repeat(30) }]), []);
    has(check([{ type: "photo", slot: "blog/one", caption: "c".repeat(31) }]), "characters in all");
  });

  it("refuses bad photo slots, figures and charts", () => {
    const chart = { type: "chart", title: "Chart", bars: [{ label: "A", value: 1 }, { label: "B", value: 2 }], summary: "S", source: { text: "T" } };
    has(body([{ type: "photo", slot: "Blog/One" }]), "group/name");
    has(body([{ type: "photo", slot: "blog/one", image: { src: "/images/examples/window-light.jpg", alt: "x" } }]), "one or the other");
    has(body([{ type: "photo" }]), "image");
    has(body([{ type: "figures", items: [] }]), "1 to 3");
    has(body([{ type: "figures", items: Array.from({ length: 4 }, () => ({ value: "1", label: "l" })) }]), "1 to 3");
    has(body([{ type: "figures", items: [{ value: "1234567890123", label: "l" }] }]), "at most 12");
    has(body([{ type: "figures", items: [{ value: "1" }] }]), "label");
    has(body([{ ...chart, bars: [{ label: "A", value: 1 }] }]), "2 to 8");
    has(body([{ ...chart, bars: Array.from({ length: 9 }, () => ({ label: "A", value: 1 })) }]), "2 to 8");
    has(body([{ ...chart, bars: [{ label: "A", value: -1 }, { label: "B", value: 2 }] }]), "0 to 1,000,000");
    has(body([{ ...chart, bars: [{ label: "A", value: 1000001 }, { label: "B", value: 2 }] }]), "0 to 1,000,000");
    has(body([{ ...chart, bars: [{ label: "A", value: "5" }, { label: "B", value: 2 }] }]), "value");
    has(body([{ ...chart, bars: [{ label: "A", value: 0 }, { label: "B", value: 0 }] }]), "at least one value above 0");
    has(body([{ ...chart, bars: [{ label: "A" }, { label: "B", value: 2 }] }]), '"value" is required');
    has(body([{ ...chart, summary: undefined }]), "summary");
    has(body([{ ...chart, source: { text: "T", href: "javascript:alert(1)" } }]), "javascript");
    has(body([{ ...chart, source: {} }]), "text");
    has(body([{ ...chart, extra: 1 }]), "extra");
  });

  it("refuses a body that is not a list, is empty, or has too many parts", () => {
    has(body("text"), "must be a list");
    has(body([]), "at least one part");
    has(body(Array.from({ length: 201 }, () => para("x"))), "at most 200");
  });

  it("refuses more than 40,000 characters in all", () => {
    const parts = Array.from({ length: 8 }, () => para("a".repeat(5000)));
    assert.deepEqual(body(parts), []);
    has(body([...parts, para("b")]), "40,000");
  });

  it("keeps the thanks page one fixed address after the contact page, reserved and linkable without a section", () => {
    assert.equal(THANKS_PATH, `${CONTACT_PATH}/thanks`);
    assert.ok(REQUIRED_LIVE.includes(CONTACT_PATH));
    assert.ok(RESERVED_PATHS.includes(THANKS_PATH));
    const withPages: Context = { repo, pages: new Map([["/contact", { status: "live", anchors: new Set<string>() }]]) };
    assert.deepEqual(body([para([{ text: "x", href: THANKS_PATH }])], withPages), []);
    has(body([para([{ text: "x", href: `${THANKS_PATH}#top` }])], withPages), "thanks page");
  });

  it("refuses a javascript: link, a data: link and an http: link", () => {
    has(body([para([{ text: "x", href: "javascript:alert(1)" }])]), "javascript");
    has(body([para([{ text: "x", href: "data:text/html,hi" }])]), "data");
    has(body([para([{ text: "x", href: "http://example.com" }])]), "http");
  });

  it("allows <page path>?try-it, judged like the page path, and nothing else after the path", () => {
    const withPages: Context = { repo, pages: new Map([["/", { status: "live", anchors: new Set(["top"]) }], ["/contact", { status: "live", anchors: new Set<string>() }]]) };
    for (const href of ["/?try-it", "/contact?try-it"]) assert.deepEqual(body([para([{ text: "x", href }])], withPages), [], href);
    has(body([para([{ text: "x", href: "/missing?try-it" }], )], withPages), "not a page on this site");
    has(body([para([{ text: "x", href: "/contact?try-it#top" }])], withPages), "not a page address");
    for (const href of ["/?try-it=headline", "/contact?try-it=style", "/?try-it=sample"]) assert.deepEqual(body([para([{ text: "x", href }])], withPages), [], href);
    for (const href of ["/?try-it=other", "/?try-it=", "/?try-it=headline&x=1", "/?try-it=headline#top"]) has(body([para([{ text: "x", href }])], withPages), "not a page address");
    has(body([para([{ text: "x", href: "/contact#top?try-it" }])], withPages), "not lowercase");
    has(body([para([{ text: "x", href: "/contact?try-it=1" }])], withPages), "not a page address");
    has(body([para([{ text: "x", href: "/contact?other" }])], withPages), "not a page address");
    has(body([para([{ text: "x", href: "/Contact?try-it" }])], withPages), "not a page address");
  });

  it("refuses a link to an archived page", () => {
    has(body([para([{ text: "x", href: "/old" }])], archivedCtx), "archived");
    assert.deepEqual(body([para([{ text: "x", href: "/contact" }])], archivedCtx), []);
  });

  it("refuses an inline link object with an extra key, a missing key or an empty text", () => {
    has(body([para([{ text: "x", href: "/contact", target: "_blank" }])]), "not a field");
    has(body([para([{ text: "x" }])]), "href");
    has(body([para([{ text: "", href: "/contact" }])]), "empty");
  });

  it("refuses an unknown part type, an unknown key and a bad level or style", () => {
    has(body([{ type: "html", text: "<b>x</b>" }]), "not a body part");
    has(body([{ type: "heading", level: 4, text: "x" }]), "level");
    has(body([{ type: "heading", level: 2, text: "x", id: "a" }]), "not a field");
    has(body([{ type: "list", style: "roman", items: ["x"] }]), "style");
    has(body(["just text"]), "must be an object");
  });

  it("refuses a list with no items or more than 30", () => {
    has(body([{ type: "list", style: "bullet", items: [] }]), "at least 1");
    has(body([{ type: "list", style: "bullet", items: Array.from({ length: 31 }, () => "x") }]), "at most 30");
  });

  it("refuses HTML, markdown links and line breaks in text", () => {
    has(body([para("<script>alert(1)</script>")]), "HTML tag");
    has(body([para("[x](https://example.com)")]), "markdown link");
    has(body([para("two\nlines")]), "control character");
    has(body([{ type: "heading", level: 2, text: "<b>x</b>" }]), "HTML tag");
  });

  it("judges a photo like any image: real alt text and a file under /images/", () => {
    has(body([{ type: "photo", image: { src: "/images/a.jpg", alt: "photo" } }]), "says nothing");
    has(body([{ type: "photo", image: { src: "/x/a.svg", alt: "A real description" } }]), "not an image");
    has(body([{ type: "photo", image: { src: "/images/a.jpg" } }]), "alt");
  });
});

const hero = (onlyOn?: string): AnyBlockDefinition => ({
  type: "latest",
  title: "Latest",
  description: "A list.",
  source: "library",
  fields: { heading: { kind: "text", label: "Heading", max: 40 } },
  buttons: { none: "A test block: it takes no row." },
  variants: [{ name: "a", description: "a" }],
  placement: { position: "any", maxPerPage: 1, rhythm: "section", ...(onlyOn === undefined ? {} : { onlyOn }) },
  motion: { entrance: "default" },
  example: { heading: "x" },
});
const first: AnyBlockDefinition = { ...hero(), type: "first", placement: { position: "first", maxPerPage: 1, rhythm: "hero" } };
const page = (path: string, file: string, type: string) => ({
  file,
  data: { path, title: `t ${path}`, description: `d ${path}`, status: "live", blocks: type === "first" ? [{ type, content: { heading: "x" } }] : [{ type: "first", content: { heading: "x" } }, { type, content: { heading: "x" } }] },
});

describe("placement.onlyOn", () => {
  it("allows the block on its page and refuses it elsewhere", () => {
    const registry = [first, hero("/blog")];
    const files = [page("/", "home.json", "first"), page("/contact", "contact.json", "first"), page("/blog", "blog.json", "latest")];
    assert.deepEqual(validatePages(files, registry, repo), []);
    const bad = validatePages([page("/", "home.json", "latest"), page("/contact", "contact.json", "first")], registry, repo);
    assert.ok(bad.some((p) => p.includes("home.json, block 2 (latest)") && p.includes("/blog")), JSON.stringify(bad));
  });

  it("the registry check refuses an onlyOn that is not a path, and a collection that is not a kind", () => {
    assert.deepEqual(validateRegistry([first, hero("/blog")]), []);
    assert.ok(validateRegistry([first, hero("blog")]).some((p) => p.includes("onlyOn")));
    const bad = { ...hero(), collection: "recipes" } as unknown as AnyBlockDefinition;
    assert.ok(validateRegistry([first, bad]).some((p) => p.includes("collection")));
    assert.deepEqual(validateRegistry([first, { ...hero(), collection: "posts" }]), []);
  });
});

describe("site rhythms (src/site-blocks/design.ts)", () => {
  const rhythmDef = (rhythm: string): AnyBlockDefinition => ({ ...hero(), type: "tight", placement: { position: "any", maxPerPage: 1, rhythm: rhythm as never } });
  const extra = { "home-tight": { full: "py-10", bottom: "pb-10" } };

  it("refuses a rhythm name that is neither the template's nor the site's", () => {
    has(validateRegistry([first, rhythmDef("snug")]), 'the rhythm "snug" is not defined');
    has(validateRegistry([first, rhythmDef("home-tight")]), 'the rhythm "home-tight" is not defined');
  });

  it("accepts a site rhythm that design.ts lists, and every template rhythm", () => {
    assert.deepEqual(validateRegistry([first, rhythmDef("home-tight")], repo, extra), []);
    for (const name of ["hero", "section", "compact"]) assert.deepEqual(validateRegistry([first, rhythmDef(name)], repo, extra), []);
  });

  it("refuses a site rhythm that reuses a template name, has a bad name or has an empty class string", () => {
    has(validateRegistry([first], repo, { section: { full: "py-4", bottom: "pb-4" } }), "is a template rhythm's name");
    has(validateRegistry([first], repo, { "Not Kebab": { full: "py-4", bottom: "pb-4" } }), "lowercase words joined by hyphens");
    has(validateRegistry([first], repo, { tight: { full: "", bottom: "pb-4" } }), "both the full and bottom classes");
  });

  it("spacingFor uses the site's row, and a template name wins over a site name", async () => {
    const { spacingFor, rhythmTable } = await import("./rhythm.ts");
    assert.equal(spacingFor(rhythmDef("home-tight"), 1, undefined, extra), "py-10");
    assert.equal(spacingFor({ ...rhythmDef("home-tight"), placement: { position: "any", maxPerPage: 1, rhythm: "home-tight" as never, joinsHero: true } }, 1, first, extra), "pb-10");
    assert.equal(spacingFor(rhythmDef("section"), 1, undefined, { section: { full: "py-1", bottom: "pb-1" } }), "py-16 md:py-24");
    assert.deepEqual(Object.keys(rhythmTable({})).sort(), ["compact", "hero", "section"]);
    assert.throws(() => spacingFor(rhythmDef("nope"), 1, undefined, extra), /not defined/);
  });
});

describe("menu anchor", () => {
  const withMenu = (menu: unknown) => ({
    file: "services.json",
    data: { path: "/services", title: "t", description: "d", status: "live", menu, blocks: [{ type: "first", content: { heading: "x" } }] },
  });
  const files = (menu: unknown) => [page("/", "home.json", "first"), page("/contact", "contact.json", "first"), withMenu(menu)];
  const problems = (menu: unknown) => validatePages(files(menu), [first], repo);
  const base = { label: "Websites", order: 2, places: ["header"] };

  it("takes a lowercase slug and works without one", () => {
    assert.deepEqual(problems(base), []);
    assert.deepEqual(problems({ ...base, anchor: "websites" }), []);
    assert.deepEqual(problems({ ...base, anchor: "step-1" }), []);
  });

  it("refuses an anchor that is not a lowercase slug", () => {
    for (const bad of ["Websites", "two words", "#websites", "", "1step", 5, null]) has(problems({ ...base, anchor: bad }), 'menu "anchor"');
  });

  it("still refuses a field that is not a menu field", () => {
    has(problems({ ...base, color: "red" }), 'menu "color" is not a menu field');
  });

  it("menuHref joins the path and the anchor", async () => {
    const { menuHref } = await import("./schema.ts");
    assert.equal(menuHref("/services", "websites"), "/services#websites");
    assert.equal(menuHref("/", "hello"), "/#hello");
    assert.equal(menuHref("/about"), "/about");
    assert.equal(menuHref("/about", undefined), "/about");
  });
});

describe("a hidden section", () => {
  const registry = [first, { ...hero(), placement: { position: "any" as const, maxPerPage: 2, rhythm: "section" as const } }];
  const withHidden = (hidden: unknown) => ({
    file: "home.json",
    data: { path: "/", title: "t", description: "d", status: "live", blocks: [{ type: "first", content: { heading: "x" } }, { type: "latest", hidden, content: { heading: "x" } }] },
  });
  const contact = page("/contact", "contact.json", "first");
  it("takes hidden: true, and refuses any other value", () => {
    assert.deepEqual(validatePages([withHidden(true), contact], registry, repo), []);
    assert.ok(validatePages([withHidden("yes"), contact], registry, repo).some((p) => p.includes('"hidden" must be true')));
    assert.ok(validatePages([withHidden(false), contact], registry, repo).some((p) => p.includes('"hidden" must be true')));
  });
});

describe("demo pages (docs/demos.md)", () => {
  const demoDef = (type: string, demo: "top" | "main" | "bottom", position: "first" | "any" = "any"): AnyBlockDefinition => ({ ...hero(), type, placement: { position, maxPerPage: 1, rhythm: "flush" as never, demo } });
  const registry = [first, demoDef("d-ribbon", "top", "first"), demoDef("d-body", "main"), demoDef("d-foot", "bottom")];
  const block = (type: string) => ({ type, content: { heading: "x" } });
  const demoPage = (extra: Record<string, unknown>, blocks = ["d-ribbon", "d-body", "d-foot"]) => ({
    file: "demos--sample.json",
    data: { path: "/demos/sample", title: "t", description: "d", status: "live", demo: { id: "sample" }, blocks: blocks.map(block), ...extra },
  });
  const files = (demo: ReturnType<typeof demoPage>) => [page("/", "home.json", "first"), page("/contact", "contact.json", "first"), demo];
  const problems = (demo: ReturnType<typeof demoPage>) => validatePages(files(demo), registry, repo);

  it("takes a demo page of demo blocks in top, main, bottom order", () => {
    assert.deepEqual(problems(demoPage({})), []);
  });
  it("needs the path /demos/<id> and no menu entry", () => {
    has(problems({ ...demoPage({}), file: "demos--other.json", data: { ...demoPage({}).data, path: "/demos/other" } }), "path must be /demos/sample");
    has(problems(demoPage({ menu: { label: "A", order: 1, places: ["header"] } })), "no menu entry");
    has(problems(demoPage({ demo: { id: "Bad Id" } })), 'demo "id"');
    has(problems(demoPage({ demo: { id: "sample", more: 1 } })), 'only "id"');
  });
  it("refuses ordinary blocks on a demo page, and demo blocks anywhere else", () => {
    has(problems(demoPage({}, ["d-ribbon", "first", "d-body"])), "built only from demo blocks");
    has(validatePages([page("/", "home.json", "first"), page("/contact", "contact.json", "first"), { file: "x.json", data: { path: "/x", title: "t", description: "d", status: "live", blocks: [block("d-ribbon")] } }], registry, repo), "only be used on a demo page");
  });
  it("keeps the order and needs a main block", () => {
    has(problems(demoPage({}, ["d-ribbon", "d-foot", "d-body"])), "comes too late");
    has(problems(demoPage({}, ["d-ribbon", "d-foot"])), "at least one main block");
  });
});

describe("marks in a block's words", () => {
  const fields: Fields = {
    heading: { kind: "text", label: "Heading", max: 20 },
    line: { kind: "text", label: "Line", max: 20, required: false },
    long: { kind: "text", label: "Long", max: 40, format: "paragraph", required: false },
    price: { kind: "text", label: "Price", max: 10, format: "none", required: false },
    hidden: { kind: "text", label: "Hidden", max: 60, editInPlace: false, required: false },
  };
  const good = { heading: "Hi" };
  const of = (more: Record<string, string>) => run(fields, { ...good, ...more });

  it("takes each preset's own marks", () => {
    assert.deepEqual(of({ heading: "**A** ==b==", line: "**a** *b*", long: "**a** *b* [c](/about)\n- d\n- e\n\nf" }), []);
  });

  it("refuses a mark the field does not allow, in the owner's words", () => {
    has(of({ heading: "*a*" }), "This line can't hold italic words. Use plain words here.");
    has(of({ heading: "[a](/about)" }), "This line can't hold a link. Use plain words here.");
    has(of({ line: "==a==" }), "This line can't hold accent words. Use plain words here.");
    has(of({ line: "a\nb" }), "This line can't hold a new line. Keep it to one line.");
    has(of({ price: "**$5**" }), "This line can't hold bold words. Use plain words here.");
  });

  it("refuses a hostile or half-written address in a link", () => {
    for (const long of ["[a](javascript:alert(1))", "[a](data:text/html,x)", "[a](//evil.example)", "[a](http://example.com)", "[a](https://u:p@example.com)", "[](/about)", "[a](/a b)"]) {
      has(of({ long }), "That link can't be used");
    }
  });

  it("judges a link's address as a button's is, and its words as link text", () => {
    has(run(fields, { ...good, long: "[see this page](/old)" }, archivedCtx), "which is archived");
    has(of({ long: "[click here](/about)" }), "does not say where the link goes");
  });

  it("counts the letters a visitor reads, not the marks or an address", () => {
    assert.deepEqual(of({ heading: "**abcdefghij** ==abcdefgh==" }), []);
    assert.deepEqual(of({ long: `[our price list](https://example.com/${"a".repeat(200)})\n- **x**` }), []);
    has(of({ heading: "**abcdefghijklmnopqrstu**" }), "is 21 characters");
    has(of({ heading: "**  **" }), "is empty");
  });

  it("leaves text that is not words on the page as it is", () => {
    assert.deepEqual(of({ hidden: "/search?q=a*b*c==d==e" }), []);
    has(of({ hidden: "a\nb" }), "control character");
  });
});
