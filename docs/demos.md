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

Real photos could not be downloaded (unsplash.com was blocked; `docs/stock-photos-approved.json` is empty). Each slot draws
a designed, decorative placeholder (`DemoPhoto`, `<id>/art/Art.tsx`). To fill one: put the file in
`public/images/demos/<id>/`, then set the block's `image` field in the page file to `{ "src": "...", "alt": "..." }`
(alt text must describe the picture). The photo then replaces the placeholder and becomes tappable in Edit mode. Strip
camera data first (`npm run strip:images`).

| Demo | Page block | Slot (`data-slot`) | File it takes | Size | Shape |
| --- | --- | --- | --- | --- | --- |
| therapy | `therapy-hero` | `therapy/hero` | `public/images/demos/therapy/chair-window.jpg` | 1800 x 1013 | 16:9 (4:3 on a phone) |
| therapy | `therapy-steps` | `therapy/cups` | `public/images/demos/therapy/two-cups.jpg` | 1800 x 686 | 21:8 (4:3 on a phone) |

The therapy about block shows a designed initials block (never a face), so it has no slot.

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
