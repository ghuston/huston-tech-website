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

## A business of its own

Each sample site has its own details in `src/content/demos/<id>.json`: `business` (name, phone, email, address, opening hours; the shape of
`business.json`), `notice` (its announcement; empty words show nothing) and `quick` (the jobs of Quick changes that fit this kind of
business, in order, from `src/edit-mode/jobs.ts`). `npm run check:content` judges it (`src/site-blocks/demos/own.ts`): the phone number is
555-01xx, the hours are there, and there are no social links. `DemoPage` hands the business to every block, and a block shows a fact only
through `shared/DemoFacts.tsx`: `DemoFact` (name, address), `DemoContact` (phone, email) and `DemoHours`. So in the demo one change to the
phone number changes it everywhere, a closed day shows under the hours, and the announcement sits under the ribbon (`DemoNotice`).

- The build writes that business into the page's try-it file (`tryDemoSite` in `scripts/finish-build.mjs`) as a site of its own: one page, a
  fixed menu and a fixed look (its colors are its own stylesheet), its own jobs, and a draft of its own in the visitor's tab.
- The page carries `data-hl-own`: in the signed-in owner's editor those facts carry no marks, so a tap on a sample site's phone number can
  never change Huston Logic's. The words and photos in the page file can still be changed there.
- This site's own Quick changes, page list for the demo and "where it shows" leave the sample sites out.
- A demo block says which jobs it answers with `serves` (src/site-blocks/README.md), names its price fields `price`, and holds its repeated
  parts as lists of objects, so on-page Add and price taps work.
- The ribbon's **Try editing this site** opens the page with `?try-it`, in a build that carries try-it mode.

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

## Design directions

Each sample site has one written direction, set before it is built: who it is for, the one memorable thing, type, palette,
rhythm, photo slots, motion and one signature moment. A new sample must be clearly different from every site below and
from Huston Logic's own look (ink, silver, green and rust, Outfit). Colors here are the starting values; each site's CSS
file holds the final ones with their measured contrast.

### The first four, in one line each (their CSS files hold the detail)

| Site | Feels like | Type | Palette | Signature |
|---|---|---|---|---|
| Same Side Couples Therapy (`therapy`) | A quiet letter in a sunlit room | Newsreader | Morning-wall blue-grey, oat, ink blue, marigold | The two-part mark drifts together once |
| Longhand Strength (`fitness`) | Chalk, iron and a whiteboard | Sora 800 | Chalk, charcoal, UI orange, bumper-plate colors as a code | The Foundations tiles ring orange in a stagger |
| Fieldnote Civil (`engineering`) | A drawing set on a big desk | Work Sans, system mono for sheet labels | Drafting film, blueprint blue, one redline | The revision cloud on the hero's site plan |
| Harbor & Oak Floors and Remodeling (`home-services`) | Samples spread on a showroom table | Fraunces with Figtree | Limewash, slate green, white oak, brass | The Floors, Kitchens, Baths chooser |

### Overprint Studio (`workshops`): print workshops in Laguna Beach

- **Who it is for.** Someone on a phone planning a Saturday with their hands: a date, a birthday, two friends, a team
  outing. And someone buying a gift for a person like that. They decide in a few minutes: which class, when, what it
  costs for three of us. The site's job is to let them do it, so booking is the page's center, not a link to elsewhere.
- **The one memorable thing.** Two inks, slightly out of register. Every display headline is printed in ink blue over a
  fluorescent pink copy offset a few pixels down and right, the way a risograph print comes off the drum. The same offset
  pink block marks what the visitor has chosen in the booker (a class, a date, a time), so the device carries meaning.
- **Type.** DM Sans (opsz axis) for display: 900 for headlines with tight tracking, 700 for class names and prices. Inter
  for everything else, 17 px at 1.55, tabular figures for prices and totals.
- **Palette.** Paper white `#ffffff` (page); pink stock `#fde7f1` (alternate bands, like riso on colored paper); ink blue
  `#1f2f72` (all text, buttons, rules); soft ink `#4b5791` (secondary text); fluorescent pink `#ff48b0` (fills, the
  offset layer, the hero field; never text); overprint violet `#5a2f87` (where the inks overlap in art; decoration).
- **Shapes.** Classes are tickets: notched sides and a perforation line between the class and its price. Controls have an
  8 px radius, choice chips are pills. No hairline-and-zero-radius broadsheet look.
- **Rhythm.** A loud first screen (a big pink field with the headline overprinted on it and one photo set into it like a
  print), then the practical middle comes early and dense: the four class tickets, then the booker, then gift
  certificates. Then it relaxes: how a class goes (a real sequence, so numbered), visiting (Laguna Beach only; the address
  comes with the booking), questions, footer.
- **The booker** (the working demo). Class, then date and time (the next two weeks, made-up times and seats, worked out in
  the browser), then party size (1 to 6, with the price as "3 x $68 = $204"), then name and email, then a review, then a
  confirmation. A gift certificate made in the same tab can be applied at the review. A running summary sits beside the
  steps on a computer and as a bar at the bottom on a phone. Every screen says plainly: a demo, made-up times, nothing
  charged, nothing sent. There is no card field anywhere: the payment step is a designed panel that says where a secure
  payment form would sit on a real site.
- **Gift certificates** (the second flow). Amount ($50, $85, $150 or another amount from $25 to $300), to, from, a short
  message, print it or email it on a date; a live preview of the printed certificate; a review; a confirmation with a
  demo code. Nothing charged, nothing sent.
- **Photo slots.** `workshops/hero-ink` (inking a brayer, 4:3), `workshops/linocut`, `workshops/letterpress`,
  `workshops/screen`, `workshops/zine` (one per class ticket, 4:3), `workshops/studio` (the room, 16:9). Placeholders are
  two-ink illustrations in the palette (halftone dots, the overlap in violet), finished artwork rather than empty boxes.
- **Motion.** The hero headline prints in two passes on load: the pink layer, then the blue. Moving between booker steps
  slides the new step in by 12 px (it answers the visitor). Buttons press like a platen: the pink offset shadow closes
  under them. Nothing loops; reduced motion shows every end state.
- **Signature moment.** On the confirmation screen the ticket's pink layer slides into register with the blue, once: the
  booking is "in register". Under reduced motion it is simply in register.

### Navel & Rye Bakehouse (`bakery`): a cafe and bakery in Fullerton

- **Who it is for.** A neighbor on the sidewalk at 7:40 deciding whether to stop: is it open, what is out of the oven,
  what does a coffee and a morning bun cost. And the person who needs three dozen pastries for Friday's meeting. Phone
  first, one hand, in a hurry.
- **The one memorable thing.** Today's bake is a kitchen ticket rail: a steel rail across the page with paper order
  tickets clipped to it, one per bake, each with its oven time. After the page loads, the tickets whose time has passed
  get an "Out of the oven" stamp and the rest say when they come out (the visitor's clock, made-up bake times).
- **Type.** Playfair Display (roman, 700 to 900) for the name, headlines and menu section names, heavy like a painted
  shop sign or an old citrus crate label. Inter for menu items, prices (tabular figures, dotted leaders) and body.
  FLAGGED: Playfair Display is a common "elegant" pick. Alternative: Lora 700, warmer and more hand-lettered. Playfair is
  kept because at 900 it reads as sign painting, not stationery.
- **Palette.** Butter `#f7e3a3` (page); bag white `#fffdf7` (tickets, the menu card, the form); rye crust `#2e1c12`
  (text); soft rye `#5e4636` (secondary text); grove green `#1f5a3d` (buttons, links, the hours band); navel orange
  `#ee7d22` (the orange in the mark and art; never text); tomato `#c2361f` (the oven stamp); steel `#8a8f93` (the rail;
  decoration).
- **Shapes.** Tickets have a punched hole, a slight tilt and a torn bottom edge. The menu is one paper card with dotted
  leaders. Buttons are 10 px rounded rectangles. Nothing else is boxed.
- **Rhythm.** A shop-sign first screen: the name huge, an "open now" line, today's hours and two actions (see today's
  bake, order ahead), with one photo. Then the rail, then the menu (coffee, pastry, bread, lunch) with prices, then a
  green band with the week's hours (today marked) and where to find it (Fullerton only), then the order-ahead form,
  questions, footer.
- **The order-ahead form** (the working demo). Pickup pre-order or catering for a group. Pre-order: quantity steppers on a
  short list with a running total, a pickup day (the next seven days as chips) and time, name and phone. Catering:
  head count, date, what kind of spread, details, name, email and phone. Every control is designed (steppers, chips,
  checkboxes, the select). On submit it shows the real success state and "Demo form. Nothing was sent."
- **Photo slots.** `bakery/hero-case` (pastries in a case, 4:3), `bakery/rye-loaves` (4:5), `bakery/morning-bun` (1:1),
  `bakery/espresso` (1:1), `bakery/pastry-box` (catering, 3:2), `bakery/bench` (flour on the bench, 16:9). Placeholders
  are flat crate-label illustrations in butter, green, orange and rye.
- **Motion.** The "open now" line and the oven stamps appear after load without movement (a fact, not a show). Steppers
  and chips answer presses. Nothing loops; reduced motion shows every end state.
- **Signature moment.** When the rail comes into view, the tickets drop onto it one after another and settle at their
  tilt (transform and opacity only, once).
