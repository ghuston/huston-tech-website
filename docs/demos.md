# Sample sites ("demos")

Sample sites show the work: each is a made-up business in a different trade, one landing page at `/demos/<id>`, plus an
index at `/demos`. The index is a normal page of this site (indexed, with the Huston Logic header and footer). A sample
site is not: it has its own look, its own header and footer, a slim honesty ribbon, and is never indexed.

## How a demo page works

- **The page file.** `src/content/pages/demos--<id>.json` with `"demo": { "id": "<id>" }`. The path must be `/demos/<id>`,
  and a demo page has no `menu`. The validator (`src/blocks/validate.ts`, `checkDemo`, `checkBlocks`) takes only demo blocks on
  a demo page, in the order top, main, bottom, and refuses demo blocks on any other page.
- **Demo blocks** are site blocks whose definition sets `placement.demo` to `"top"` (the ribbon and the demo's header,
  above `main#main`), `"main"` or `"bottom"` (its footer). The first block is always `demo-ribbon` (position `first`).
  Give them `notInPicker`, rhythm `flush` and `motion.entrance: "none"` unless the demo has a reason.
- **Rendering.** `src/app/(demo)/demos/[id]/page.tsx` renders the page with `DemoPage` (`src/site-blocks/demos/DemoPage.tsx`):
  no `SiteChrome`, so none of this site's notice, header or footer; the main blocks sit in the one `main#main` (the skip
  link in the root layout points at it); the wrapper carries `data-demo="<id>"` and the Edit mode page mark. The catch-all
  route skips demo pages. Metadata is `noindex`.
- **Not indexed.** `noindex` meta, out of `indexableRoutes` (the sitemap) and the shared Lighthouse audit, in
  `noindexRoutes` (so the accessibility scan covers them), and an `X-Robots-Tag: noindex` header for `/demos/*`
  (`extraHeaderBlocks` in `site.config.ts`; `/demos/*` does not match `/demos`, the index, which is indexed). No JSON-LD.
- **Fonts and motion.** `fonts.ts` loads each demo's display font(s) as CSS variables (`--demo-font-therapy`, `-fitness`, `-engineering`, `-home-services`, `-home-services-body`); `DemoPage` puts only the current demo's on its wrapper. `shared/motion.css` and `DemoMotion` give `data-arrive="fade|rise|slide"` (with `data-arrive-step="1"` to `"8"` for a stagger), `.demo-press` and `.demo-lift`; start frames exist only under `html.demo-arrive` (set by DemoMotion in the same effect that releases what is already in view, so a failed script hides nothing) with no-preference motion; elements added later are watched too.
- **Styles.** One CSS file per demo, `src/site-blocks/demos/<id>/<id>.css`, scoped to `[data-demo="<id>"]`, defining the
  palette and type as `--demo-*` variables; `shared/shared.css` (ribbon, form, photo slot) reads only those. They are
  listed in `demos.css`, which `DemoPage.tsx` imports, so the CSS loads on `/demos/<id>` pages only. The skip link and the
  page background are re-colored with `body:has([data-demo="<id>"])`. Colors live in the CSS, never in a component.
- **Forms are demos.** `DemoForm` (client, `shared/demo-form/`, loaded through `shared/on-demand.tsx`) has no `action`, no
  `fetch` and no storage. The browser validates; on submit it shows the success state the real form would show plus
  "Demo form. Nothing was sent." The `demo-form` block is a standalone section; a demo block can also embed `DemoForm`.
- **Edit mode.** Every text, button label and photo field is marked, so "Try editing this site" (`?try-it`) works on
  every demo (`out/_try-it/pages/demos--<id>.json` is written for every live page file). Success words are
  `editInPlace: false` (they only exist after a submit).

## The index (/demos)

Each sample shows in a large browser frame holding a full-page screenshot of its real page; the picture pans down through the page
on hover and on keyboard focus of the frame's link (CSS transform only, `--duration-pan`, off under reduced motion). The pictures are
`public/images/demos-index/<id>.webp` (1280 wide, top 3200 px) and `<id>-640.webp` (phones), with their sizes in
`src/content/demos-previews.json`. **After any sample page changes, rebuild and rerun `npm run build` then `npm run demos:previews`**
(`scripts/demos-previews.mjs`: serves `out/`, photographs each live `demos--<id>.json` page at 1280 x 800 with reduced motion), and commit
the new files. A live iframe is not used: it would need loosening `frame-ancestors 'none'`.

## Folders

```
src/content/pages/demos.json                 the index (normal page, indexed)
src/content/pages/demos--<id>.json           one demo page
src/site-blocks/demos-index/                 the index's cards block (a normal block)
src/site-blocks/demos/DemoPage.tsx           renders a demo page
src/site-blocks/demos/definitions.ts         every demo block definition (one array per demo)
src/site-blocks/demos/components.tsx         every demo block component, by type
src/site-blocks/demos/demos.css              imports shared.css and each demo's CSS
src/site-blocks/demos/shared/                ribbon, form, DemoPhoto, shared.css, field shapes
src/site-blocks/demos/<id>/                  one folder per demo: blocks, art, <id>.css
public/images/demos/<id>/                    the demo's photos
```

## Photo slots

Each demo photo is a named slot in `src/content/photo-slots.json` (id `<demo>/<name>`, file `/images/demos/<demo>/<name>.webp`, size,
shape, alt text, a candidate photo page and a note). `docs/demo-photos.md` (`npm run photos:list`; `check:content` fails when it is
stale) is the shopping list: for each slot, the name to save as, the folder, the size, the candidate and what it shows.

1. Save the downloaded photo as `incoming/demos/<demo>/<name>.jpg` (any of jpg, jpeg, png, webp).
2. `npm run place:photos` crops it to the slot's size, writes a WebP under 450 KB with no camera data to
   `public/images/demos/<demo>/<name>.webp` and records it in `docs/photo-log.md`.
3. `npm run photos:list`, then build. Nothing in a page file changes.

A block draws a slot with `DemoPhoto` and its `slotId`: the page's `image` field when it is set, else the placed file (with the slot's
alt text), else the demo's own designed placeholder (`<id>/art/Art.tsx`, decorative). `data-slot` names the slot in the page. A 2:1 or
20:9 slot is listed as 16:9 in the file (the nearest shape the list supports) and its note gives the size it is shown at; the demo's
CSS sets the real box. The therapy about block shows a designed initials block (never a face), so it has no slot.

## Move a demo to its own repo

1. Copy `src/site-blocks/demos/<id>/`, `src/site-blocks/demos/shared/`, `DemoPage.tsx`, `demos.css` (keep only that demo's
   line), `src/content/pages/demos--<id>.json` and `public/images/demos/<id>/`.
2. Change the ribbon's one fixed link (`shared/demo-ribbon/DemoRibbonBlock.tsx`, `/demos`) to the full address of the index.
3. In this repo, delete the demo's lines in `definitions.ts`, `components.tsx` and `demos.css`, its page file and its
   card in `demos.json`; run `npm run blocks:catalog`.

## Add a demo

1. Make `src/site-blocks/demos/<id>/` with a header block (placement `demo: "top"`), main blocks (`"main"`) and a footer
   (`"bottom"`); each block is `definition.ts` plus a component, marked with `field()`, named `<id>-<part>`.
2. Write `<id>/<id>.css`: define `--demo-bg`, `--demo-ink`, `--demo-ink-soft`, `--demo-accent`, `--demo-accent-deep`,
   `--demo-accent-ink`, `--demo-field-bg`, `--demo-photo-bg`, `--demo-ribbon-bg`, `--demo-ribbon-ink`, `--demo-focus`,
   `--demo-display`, `--demo-sans` on `[data-demo="<id>"]`, plus the `body:has(...)` background and skip link rules. Check
   every text pair for WCAG AA and say the ratios in the file's comment.
3. Add the definitions to `definitions.ts` and the components to `components.tsx`; add the CSS line to `demos.css`.
4. Write `src/content/pages/demos--<id>.json` (`demo`, `demo-ribbon` first). A card in `demos.json` links to `/demos/<id>`
   and `/demos/<id>?try-it`.
5. `npm run blocks:catalog`, `npm run check`, build, then run the accessibility suite (the route is picked up from the
   page file) and Lighthouse on the new route (it is not in the shared audit because it is `noindex`).
