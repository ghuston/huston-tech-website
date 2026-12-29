# Blocks

<!-- This file is generated. Do not edit it by hand; run `npm run blocks:catalog`. -->

This file is generated from the block library (`src/blocks/` and `src/site-blocks/`). Do not edit it by hand: run
`npm run blocks:catalog`. The same facts for programs are in `docs/blocks.json`. `npm run check:content` fails when
either file is out of date.

A page is one file in `src/content/pages/` with an ordered list of blocks. Each block is a designed section: pick a
type, optionally a variant, and fill in its content.

An image the owner can change in Edit mode must be an `image` field in the block's definition, rendered through the
field marker. An image written into a component is part of the design and the owner cannot change it;
`npm run report:fixed-images` lists those after a build.

Some sections draw a made-up screen or card as part of their design, with example names and words in it. Words an owner
may want to change must be content fields in the block's definition, so they can be tapped in Edit mode and asked about.
Words that are only decoration (never read as content) stay in the design. The same report lists the words drawn inside
a section's picture that no field marks.

**Edit mode marks.** A field's mark (`field(pointer)`) goes on the element that holds exactly that field's words or
picture and nothing else. Never put a mark on a card, on a link that wraps a card, or on any element that also holds other
text or another mark: the editor picks the innermost marked thing under a tap, so a mark on a wrapper makes the words inside
it unreachable, or makes a heading in a card read as the button around it. A link around a card carries no mark; its address
is the link field. A button's label is marked on the label's own span (`Button` and `TextLink` do this), and a block draws its
action through `ActionLink`, which reads the owner's choice of button look (the action's optional `style`). `npm run report:marks`
lists marks that wrap another mark or words that are not their own field, and text fields no element in the `/blocks`
showcase marks.

**Prices and days in Edit mode.** A text field that holds one price and nothing more ("$45", "from $750", "45 €") is a price to
its owner: a tap lets them type only the number, and the words around it stay. Keep a price in a field of its own, never inside a
sentence. A day is a `date` field, marked on the element that shows it: a tap opens a date box. An optional `date` field of the
section itself can be given a day even while it has none.

Repeated items are a list. Any items a block repeats (steps, cards, bullets, questions, logos, paragraphs) are one list field
of objects, never numbered fields (`step1`, `step2`) and never a list of plain words. The owner can then add to the list, take
from it, move an item up or down and hide an item or the whole section, all by tapping, with no AI. A hidden section or item
stays in the file with `hidden: true` and visitors do not get it. `npm run report:lists` lists every block that breaks this.

## Page rules

- **Page file.** One file per page in src/content/pages/. home.json is the home page (/); every other file is named after its path (services.json is /services; services--residential.json is /services/residential, a page under another). Paths are lowercase words joined by hyphens, one or two levels deep, and each is used once. A two-level path cannot start with /blog, the catalog page or another address the site keeps, and the catalog block stays on a one-level page.
- **Page keys.** `path`: "/", a one-level path like "/services" or a two-level path like "/services/residential". Must match the file name. `title`: The page's search-result title, 1 to 80 characters. `description`: The page's search-result description, 1 to 200 characters. `status`: "live" or "archived". `menu` (optional): Where the page appears in the menu: { label, order, places }. `demo` (optional): Makes the page a sample site (docs/demos.md): { id }, the path must be /demos/<id>. It renders without the site's header and footer, is not indexed, and takes only demo blocks. `blocks`: The page's sections, in order: at most 20.
- **Menu.** `label`: The words in the menu, 1 to 24 characters. `order`: A number; lower numbers come first. `places`: Any of "header", "footer", "legal". A page appears in the menu only if it has a menu entry. At most 6 live pages may be in the header.
- **Block keys.** `type`: The name of a block in this catalog. `variant` (optional): One of the block's variants; the first is used when it is left out. `anchor` (optional): A lowercase name (letters, digits, hyphens; starts with a letter; at most 40 characters) that links can point to as /page#name. Unique on the page. `hidden` (optional): true hides the section: it stays in the file but visitors do not get it. Leave it out to show the section. Set it with a set on /blocks/<index>/hidden (null shows it again). The editor never hides the page's first section or the contact form. `content`: The block's fields, as listed in its entry. Any entry of a list of objects may also have "hidden": true, which keeps it in the file but not on the page (a list still needs its minimum of entries that are not hidden).
- **Status.** `live`: the page is built, listed in the menu places it asks for, and in the sitemap. `archived`: the page leaves the build, the menu and the sitemap. The file and its content stay, and setting it back to live restores it. A link to an archived page fails the check.
- **Required pages.** `/` and `/contact` must exist and stay live. Reserved paths no page may take: `/blocks`, `/api`, `/contact/thanks`, `/gift-cards/thanks`, `/booking/thanks`, `/start`, `/og.png`, `/icon.svg`, `/sitemap.xml`, `/robots.txt`, `/404`, `/index`, `/_not-found`, `/_next`, `/mcp`, `/owner`, `/oauth`.
- **The first block.** The first block must be a block whose position is "first" (the hero). It carries the page's one H1, so a page has exactly one.
- **Focal animation.** At most one block per page may carry a signature (focal) animation.
- **Length.** At most 20 blocks on a page.
- **Text.** Text is plain. Only **bold** and [[placeholder]] marks are allowed. No HTML tags, no HTML entities, no markdown links and no control characters (line breaks, tabs, hidden characters).
- **Links.** Allowed: An internal path (/name) or a path with an anchor (/name#anchor) that points to a live page, and to an anchor that exists on it. An https:// address. A mailto: address. A tel: number. "@booking": the site's booking link (the scheduler when set, otherwise /contact#book). Never: `javascript:`, `data:`, `http:`, `//host`, or any other kind of address (a `//host` address has no scheme).
- **Images.** An image is { src, alt } with an optional focus: center, top, bottom, left or right. The file must exist under /images/ and be a jpg, png or webp. Each image slot has a shape (3:2, 4:3, 4:5, 1:1 or 16:9) and the picture is cropped to it; focus says which part to keep. The alt text must really describe the picture, so it can't be empty or only a generic word. Formats: jpg, png, webp. Alt text that is only one of these words is rejected: image, img, photo, picture, graphic, icon, logo, alt, alt text, todo, tbd, untitled, placeholder.
- **Files.** A link may point to a PDF under /files/ that exists, such as /files/price-sheet-k3x9q2mz.pdf. Visitors download it.
- **Video.** A video address must be from YouTube or Vimeo. The player is rebuilt from the video's id, not from the address that was pasted. Allowed player origins: https://www.youtube-nocookie.com, https://player.vimeo.com, https://open.spotify.com, https://embed.podcasts.apple.com.
- **Audio.** An episode address must be from Spotify or Apple Podcasts. The player is rebuilt from the episode's id, not from the address that was pasted.

## Collections

A collection is a list of items of one kind. Each item is one JSON file, `src/content/collections/<kind>/<slug>.json`, holding its `status` and its fields. List blocks and the blog show them. Items are archived, never deleted.

### Posts (`posts`)

Blog posts. Each one is a page at /blog/<slug>, listed newest first on /blog.

- **File.** `src/content/collections/posts/<slug>.json`. Lowercase words and digits joined by hyphens, 1 to 60 characters. It is the file name and, for a post, the address (/blog/<slug>).
- **Status.** Every item has a status: draft (built only outside production), live, or archived (never shown, never deleted).
- **Sort.** Newest date first.

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Title | yes | up to 90 characters |
| `description` | Summary. The search description, and the summary shown in lists. | yes | up to 170 characters |
| `date` | Date. The day the post was written, like 2026-03-27. | yes | a date, YYYY-MM-DD |
| `updated` | Updated. Only when the post was changed later. | no | a date, YYYY-MM-DD |
| `image` | Photo | no | a picture under /images/ with real alt text, shape 3:2 |
| `body` | Post | yes | up to 200 parts and 40000 characters: headings, paragraphs, lists, quotes and photos |

**Example:**

```json
{
  "status": "live",
  "title": "[[Post title]]",
  "description": "[[A sentence that says what the post is about]]",
  "date": "2026-03-27",
  "image": {
    "src": "/images/examples/vase-and-pears.jpg",
    "alt": "A pale blue vase beside a blue pear and a rust-red pear on a table"
  },
  "body": [
    {
      "type": "heading",
      "level": 2,
      "text": "[[A heading that opens the first section]]"
    },
    {
      "type": "paragraph",
      "text": [
        "[[A paragraph that explains the first idea. Questions? ]]",
        {
          "text": "Get in touch",
          "href": "/contact"
        },
        "."
      ]
    },
    {
      "type": "list",
      "style": "bullet",
      "items": [
        "[[First point]]",
        "[[Second point]]"
      ]
    },
    {
      "type": "quote",
      "text": "[[A short quote worth pulling out]]",
      "source": "[[Who said it]]"
    },
    {
      "type": "figures",
      "items": [
        {
          "value": "[[00%]]",
          "label": "[[What the first number measures]]",
          "source": "[[Who measured it, and the year]]"
        },
        {
          "value": "[[00%]]",
          "label": "[[What the second number measures]]"
        }
      ]
    },
    {
      "type": "chart",
      "title": "[[What the chart compares]]",
      "unit": "%",
      "bars": [
        {
          "label": "[[First group]]",
          "value": 60
        },
        {
          "label": "[[Second group]]",
          "value": 30
        },
        {
          "label": "[[Third group]]",
          "value": 10
        }
      ],
      "summary": "[[One or two sentences that say what the chart shows, for readers who cannot see it]]",
      "source": {
        "text": "[[Who measured it, and the year]]"
      }
    },
    {
      "type": "photo",
      "image": {
        "src": "/images/examples/window-light.jpg",
        "alt": "Soft light falling through a window onto a wooden table"
      },
      "caption": "[[A caption for the photo]]"
    }
  ]
}
```

### Videos (`videos`)

Videos from YouTube or Vimeo. A video plays on the page only when a visitor presses play.

- **File.** `src/content/collections/videos/<slug>.json`. Lowercase words and digits joined by hyphens, 1 to 60 characters. It is the file name and, for a post, the address (/blog/<slug>).
- **Status.** Every item has a status: draft (built only outside production), live, or archived (never shown, never deleted).
- **Sort.** Newest date first.

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Title | yes | up to 90 characters |
| `url` | Video address. A YouTube or Vimeo address. | yes | a YouTube or Vimeo address |
| `caption` | Caption | no | up to 200 characters |
| `date` | Date | yes | a date, YYYY-MM-DD |

**Example:**

```json
{
  "status": "live",
  "title": "[[Video title]]",
  "url": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
  "caption": "[[A sentence that says what to expect]]",
  "date": "2026-03-27"
}
```

### Podcast episodes (`episodes`)

Podcast episodes from Spotify or Apple Podcasts. An episode plays on the page only when a visitor presses play.

- **File.** `src/content/collections/episodes/<slug>.json`. Lowercase words and digits joined by hyphens, 1 to 60 characters. It is the file name and, for a post, the address (/blog/<slug>).
- **Status.** Every item has a status: draft (built only outside production), live, or archived (never shown, never deleted).
- **Sort.** Newest date first.

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Title | yes | up to 90 characters |
| `url` | Episode address. A Spotify or Apple Podcasts episode address. | yes | a Spotify or Apple Podcasts episode link |
| `summary` | Summary | no | up to 300 characters |
| `date` | Date | yes | a date, YYYY-MM-DD |

**Example:**

```json
{
  "status": "live",
  "title": "[[Episode title]]",
  "url": "https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk",
  "summary": "[[A sentence or two about the episode]]",
  "date": "2026-03-27"
}
```

### Testimonials (`testimonials`)

Quotes from named clients, in the order you choose. Never write one the client did not say.

- **File.** `src/content/collections/testimonials/<slug>.json`. Lowercase words and digits joined by hyphens, 1 to 60 characters. It is the file name and, for a post, the address (/blog/<slug>).
- **Status.** Every item has a status: draft (built only outside production), live, or archived (never shown, never deleted).
- **Sort.** By the item's order number (lower first), then by its name.

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `quote` | Quote. Only words the client really said. | yes | up to 600 characters |
| `name` | Name. The named person who said it. | yes | up to 80 characters |
| `role` | Role | no | up to 60 characters |
| `organization` | Business | no | up to 80 characters |
| `order` | Order. Lower numbers come first. | yes | a whole number from 0 to 999 |
| `quoteLong` | Fuller quote. Used inside a case study. Only words the client really said, cuts marked with …. | no | up to 1000 characters |
| `industry` | Client's industry | no | up to 60 characters |
| `source` | Where the approval came from. The written source and its date, for example a client survey or wrap-up feedback. | no | up to 120 characters |
| `placements` | Pages it may appear on | no | 1 to 4 items, each one of "home", "past-work", "services", "about" |
| `caseStudy` | Case study it belongs to | no | one of "hideout-fitness", "irvine-family-counseling" |

**Example:**

```json
{
  "status": "live",
  "quote": "[[Client quote, from a named client]]",
  "name": "[[Client name]]",
  "role": "[[Client role]]",
  "organization": "[[Client business]]",
  "order": 1
}
```

### Team (`team`)

The people on the team, in the order you choose.

- **File.** `src/content/collections/team/<slug>.json`. Lowercase words and digits joined by hyphens, 1 to 60 characters. It is the file name and, for a post, the address (/blog/<slug>).
- **Status.** Every item has a status: draft (built only outside production), live, or archived (never shown, never deleted).
- **Sort.** By the item's order number (lower first), then by its name.

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `name` | Name | yes | up to 80 characters |
| `role` | Role | yes | up to 60 characters |
| `bio` | Bio | no | up to 400 characters |
| `photo` | Photo | no | a picture under /images/ with real alt text, shape 4:5 |
| `order` | Order. Lower numbers come first. | yes | a whole number from 0 to 999 |

**Example:**

```json
{
  "status": "live",
  "name": "[[Team member name]]",
  "role": "[[Team member role]]",
  "bio": "[[Two sentences about this person]]",
  "photo": {
    "src": "/images/examples/jug-and-cups.jpg",
    "alt": "A tall blue jug beside two small cups on a table"
  },
  "order": 1
}
```

### Catalog (`catalog`)

The pieces in the catalog, in the order you choose. Each is a page under the catalog page, with a price estimate and a quote request.

- **File.** `src/content/collections/catalog/<slug>.json`. Lowercase words and digits joined by hyphens, 1 to 60 characters. It is the file name and, for a post, the address (/blog/<slug>).
- **Status.** Every item has a status: draft (built only outside production), live, or archived (never shown, never deleted).
- **Sort.** By the item's order number (lower first), then by its name.

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `name` | Name | yes | up to 80 characters |
| `photos` | Photos. The first photo is the cover. Each needs a few words of alt text that say what it shows. | yes | 1 to 6 items, each a picture under /images/ with real alt text, shape 4:5 |
| `description` | Description | yes | up to 600 characters |
| `filters` | Filters. For each filter, the values that fit this piece. Leave a filter out when it does not apply. | no | filter ids from src/content/catalog.json, each with 1 to 6 of that filter's value ids |
| `price` | Price. A low and a high in whole currency units, or "ask" to show "Price on request". | yes | a low and a high in whole currency units (0 to 10,000,000, low not above high), or "ask" for price on request |
| `options` | Options. Up to 4 option groups from the pricing table that change this piece's estimate. | no | up to 4 option group ids from src/content/pricing.json |
| `perPerson` | Per-person fee. The pricing table's per-person fee applies to this piece. | no | yes or no |
| `available` | Available. Write false for a piece that stays on the site but cannot be ordered right now. Leave it out when it is available. | no | yes or no |
| `order` | Order. Lower numbers come first. | yes | a whole number from 0 to 9999 |

**Example:**

```json
{
  "status": "live",
  "name": "Tall jug, ash glaze",
  "photos": [
    {
      "src": "/images/examples/vase-and-pears.jpg",
      "alt": "A pale blue vase beside a blue pear and a rust-red pear on a table"
    }
  ],
  "description": "A thrown jug with a comfortable handle. Finished in ash glaze.",
  "filters": {
    "type": [
      "jug"
    ],
    "glaze": [
      "ash"
    ],
    "size": [
      "small"
    ],
    "finish": [
      "glossy"
    ],
    "collection": [
      "everyday"
    ],
    "made": [
      "to-order"
    ]
  },
  "price": {
    "low": 60,
    "high": 75
  },
  "options": [
    "glaze-colour",
    "size"
  ],
  "order": 1
}
```

### Events (`events`)

Events with a day, and a time, a place and a short description when they have them. The list shows the upcoming ones, soonest first, and leaves out events that have passed (at the next publish: the site is static).

- **File.** `src/content/collections/events/<slug>.json`. Lowercase words and digits joined by hyphens, 1 to 60 characters. It is the file name and, for a post, the address (/blog/<slug>).
- **Status.** Every item has a status: draft (built only outside production), live, or archived (never shown, never deleted).
- **Sort.** Soonest start first.

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `name` | Name | yes | up to 90 characters |
| `start` | Starts. The day it is on, with the time it begins when it has one, in your business's time zone: 2026-03-27 or 2026-03-27T18:30. | yes | a date and a time, YYYY-MM-DDTHH:MM, in the site's time zone, or a day alone, YYYY-MM-DD |
| `end` | Ends | no | a date and a time, YYYY-MM-DDTHH:MM, in the site's time zone |
| `place` | Place | no | up to 120 characters |
| `description` | Description | no | up to 300 characters |
| `link` | Link. A page with more about the event, like tickets or a sign-up. | no | a link (see Page rules) |

**Example:**

```json
{
  "status": "live",
  "name": "Open evening",
  "start": "2099-03-27T18:30",
  "end": "2099-03-27T20:00",
  "place": "At the shop",
  "description": "Come in, look around and ask me anything."
}
```

## Settings

Five files hold the site-wide settings. Each is one JSON object and is checked by `npm run check:content`.

### Business (`src/content/business.json`)

The business details every page can show: name, phone, email, address, hours and social links.

| Field | Required | Rule |
| --- | --- | --- |
| `name` | yes | The business name, up to 80 characters. |
| `phone` | yes | A phone number: 7 to 20 digits, spaces and + ( ) - . only. "" for none. |
| `email` | yes | One email address. "" for none. |
| `address` | yes | Up to 4 address lines, each up to 80 characters. [] for none. |
| `hours` | yes | null (no hours shown) or all seven days (monday, tuesday, wednesday, thursday, friday, saturday, sunday), each "closed" or { "opens": "09:00", "closes": "17:00" } in 24-hour time, closing after opening. |
| `specialHours` | no | Days off and days with different hours, up to 30, each { "from", "to", "closed": true } or { "from", "to", "opens", "closes" }: the first and last day as YYYY-MM-DD (the same day for one day), times in 24-hour time, no day in two entries. A "label" of up to 40 characters is optional. They show under the weekly hours until the last day has passed. |
| `hoursNote` | no | A note under the hours, up to 120 characters. |
| `social` | yes | Up to 8 links, each { "network", "url" }. Networks: instagram, facebook, linkedin, youtube, tiktok, x, pinterest, threads. The address must be https:// and on that network's own site. |

### Brand (`src/content/brand.json`)

The colors, fonts and logo. src/app/palette.css and src/lib/fonts.ts are generated from it (npm run sync:config); never edit them by hand.

**Colors** (`colors`, each written as `#rrggbb`):

- **brand:** `green`, `greenDeep`, `greenEdge`, `tint`, `glow`, `mint`. The brand color is `green`; its five companions are derived from it, keeping their lightness and softness and taking its hue.
- **accent:** `rust`. The accent color is `rust`.
- **neutrals:** `silver`, `silver2`, `white`, `ink`, `ink2`, `line`. Text and background colors that Huston Logic sets; they are not changed by chat.

**Contrast rule.** Every foreground and background pair the design puts together must keep its contrast: 17 text pairs need 4.5 to 1, and 8 pairs (large text, icons, control edges, the focus ring) need 3 to 1. A color that fails is refused with the nearest one that works.

**Fonts** (`fonts`). Each role takes one of its listed fonts, by id. The first of each role is the template default.

- `display`: outfit (Outfit), manrope (Manrope), sora (Sora), dm-sans (DM Sans), plus-jakarta-sans (Plus Jakarta Sans), fraunces (Fraunces)
- `body`: inter (Inter), source-sans-3 (Source Sans 3), work-sans (Work Sans), nunito-sans (Nunito Sans), figtree (Figtree), lora (Lora)
- `accent`: newsreader (Newsreader), fraunces (Fraunces), lora (Lora), playfair-display (Playfair Display)

**Logo** (`logo`). null (the business name is shown as text) or { src, alt, width, height }: an uploaded photo like /images/uploads/k3x9q2mz.webp with real alt text, at least 160 by 80 pixels, between square and 6 times wider than tall.

### Notice (`src/content/notice.json`)

A one-line notice above the header, with an optional link and last day.

| Field | Required | Rule |
| --- | --- | --- |
| `text` | yes | The notice, up to 120 characters. "" for no notice. |
| `link` | no | { label, href }: the link words (up to 40 characters) and a link (see Page rules). It needs notice text. |
| `endsOn` | yes | The last day it shows, YYYY-MM-DD, or null for no end date. |

### Catalog (`src/content/catalog.json`)

The word for a catalog item and the filters visitors narrow the catalog by. Renaming a label never changes its id, so links from ads keep working.

| Field | Required | Rule |
| --- | --- | --- |
| `itemWord` | yes | { "singular", "plural" }: what one item and many items are called, for example "piece" and "pieces". Each 1 to 24 characters. |
| `filters` | yes | 0 to 7 filters, each { "id", "name", "values" }: the id is a slug (lowercase words and digits joined by hyphens, 1 to 40 characters, unique), the name is 1 to 30 characters, and "values" is 1 to 24 of { "id", "label" } (a slug id, a label of 1 to 40 characters). A value or filter a live item uses cannot be removed. [] for none. |

### Pricing (`src/content/pricing.json`)

The pricing table every catalog estimate comes from: currency, rounding, option groups, an optional per-person fee, exact prices and added amounts. Owners enter numbers only, never formulas.

| Field | Required | Rule |
| --- | --- | --- |
| `currency` | yes | One of USD, CAD, GBP, EUR, AUD, NZD. |
| `rounding` | yes | The step shown prices round to: 1, 5, 10, 25, 50, 100, 500, 1000. |
| `spread` | yes | A whole percent from 0 to 50 that widens every range. |
| `note` | yes | The sentence shown beside every estimate, 1 to 160 characters. |
| `groups` | yes | 0 to 6 option groups, each { "id", "name" (1 to 30 characters), "choices" }. A group has 2 to 12 choices, each { "id", "label" (1 to 40 characters) } and exactly one of "add" (a whole number from -100000 to 1000000) or "multiply" (0.1 to 10, at most 4 decimals). The first choice is the default. |
| `perPerson` | yes | null, or { "label" (1 to 24 characters), "amount" (a whole number from 0 to 10000), "min", "max" (1 to 1000, min not above max) }. |
| `exact` | yes | Item slug, then option group id, then choice id, then a whole amount from 0 to 10000000: an exact price that replaces the item's base price when that choice is picked. Only one group per item may have exact prices, and the item must use that group. |
| `amounts` | no | Optional (no key means none). Item slug, then option group id, then choice id, then a whole amount from 0 to 10000000 that is added to the item's base price when that choice is picked; the group's own add or multiply is then not used for that item. A piece may have amounts for any number of its groups (an estimate is the base plus one amount per such group), must have an amount for every choice it sells and for the group's first choice (unless archived), and may not have both exact prices and amounts for one group. |

## Hero (`hero`)

The top of a page: a small line above, the page headline, a short introduction and, if wanted, one button.

**Where it can go:** first on the page, once.

**Buttons of its own:** up to 1, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Left-aligned, with a soft glow in the top-right corner.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small line above the headline | no | up to 60 characters |
| `title` | Headline. The page's one main heading. | yes | up to 90 characters |
| `intro` | Introduction | no | up to 320 characters |
| `action` | Button | no | button words up to 40 characters, a link, and optionally its look (button or link) |
| `buttons` | Buttons | no | 0 to 1 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. The first block is the first paint, so it shows at once and never waits on motion.

**Example:**

```json
{
  "eyebrow": "A short line that sets the scene",
  "title": "A headline that says what this page is about",
  "intro": "One or two sentences that say more about the page.",
  "action": {
    "label": "A label that says what the button does",
    "href": "@booking"
  }
}
```

## Highlights (`highlights`)

A heading and a set of short ideas, each with a title and a few lines of text, and optionally a photo above each. Good for services, reasons or features.

**Where it can go:** anywhere, up to 3 times.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `two-column` (default): The ideas sit in two columns (one column on phones), with soft dividers.
- `three-column`: The ideas sit in three columns on wide screens (with three or more ideas), two on tablets, one on phones.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `items` | Ideas | yes | 2 to 9 items (give every item image, or none) |
| `items[].title` | Title | yes | up to 70 characters |
| `items[].body` | Text | yes | up to 280 characters |
| `items[].image` | Photo. Cropped to a 3 by 2 shape. Give every idea a photo, or none. | no | a picture under /images/ with real alt text, shape 3:2 |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that says what this section covers",
  "items": [
    {
      "title": "A short title for the first idea",
      "body": "A sentence or two that explains the first idea in plain words."
    },
    {
      "title": "A short title for the second idea",
      "body": "A sentence or two that explains the second idea in plain words."
    },
    {
      "title": "A short title for the third idea",
      "body": "A sentence or two that explains the third idea in plain words."
    }
  ]
}
```

## Text section (`prose`)

A heading with a few paragraphs under it. Good for a story, a background or a longer explanation.

**Where it can go:** anywhere, up to 4 times; it sits close under the hero.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Paragraphs in a comfortable reading width.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `paragraphs` | Paragraphs | yes | 1 to 8 items |
| `paragraphs[].text` | Paragraph | yes | up to 900 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that says what this section covers",
  "paragraphs": [
    {
      "text": "A paragraph of plain text that describes itself."
    },
    {
      "text": "A second paragraph, also plain text, that continues the thought."
    }
  ]
}
```

## Questions and answers (`faq`)

A heading and a list of questions that open to show their answers.

**Where it can go:** anywhere, once.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Questions open and close one by one; works without JavaScript.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `items` | Questions | yes | 1 to 12 items |
| `items[].question` | Question | yes | up to 140 characters |
| `items[].answer` | Answer | yes | up to 900 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that introduces the questions",
  "items": [
    {
      "question": "A question a visitor might ask?",
      "answer": "A plain answer that describes itself."
    },
    {
      "question": "Another question a visitor might ask?",
      "answer": "A second plain answer."
    }
  ]
}
```

## Closing call to action (`closing-cta`)

The last block on a page: a heading, a line of text and one button that says what to do next.

**Where it can go:** last on the page, once.

**Buttons of its own:** up to 1, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Left-aligned, with a soft glow that blends it into the page.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `body` | Text | no | up to 280 characters |
| `action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |
| `note` | Small note under the button | no | up to 160 characters |
| `buttons` | Buttons | no | 0 to 1 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that invites the next step",
  "body": "One or two plain sentences that say what happens next.",
  "action": {
    "label": "A label that says what the button does",
    "href": "/contact"
  },
  "note": "A small reassuring line"
}
```

## Contact form (`contact-form`)

A booking column next to the site's contact form. The form itself is wired to the site's own settings.

**Where it can go:** anywhere, once; it sits close under the hero.

**Fixed anchor:** `#book` (links can point to it; it cannot be changed).

**Buttons of its own:** none. Its form and booking button are the action; another button would compete with them.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The booking column on the left, the form on the right (stacked on phones).

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Booking heading | yes | up to 60 characters |
| `body` | Booking text | yes | up to 400 characters |
| `buttonLabel` | Booking button label | yes | up to 40 characters |
| `unsetNote` | Note shown while no booking link is set. Visitors see this instead of a working button until the site's booking link is set up. | yes | up to 120 characters |

**Motion:** No entrance motion. People type here, so the form stays still and is usable the moment it appears.

**Example:**

```json
{
  "heading": "A short heading about booking a time",
  "body": "A sentence or two that says what a booking is for.",
  "buttonLabel": "A label that says what the button does",
  "unsetNote": "A note that says the booking link is not set up yet"
}
```

## Form (`form`)

One of the site's forms (a quote request, a download sign-up) in a panel, with an optional heading and a sentence above or beside it. The form's fields, button and thank-you message are in its own form file.

**Where it can go:** anywhere, once.

**Buttons of its own:** none. The form's own send button is the action; another button would compete with it.

**Variants** (set with `variant`; the first is used when it is left out):

- `stacked` (default): The heading and intro above the form panel, in one centred column.
- `beside`: The heading and intro on the left, the form panel on the right (stacked on phones).

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `form` | Form. The id of a live form, other than the contact form. | yes | the id of a live form (never the contact form or the quote form) |
| `heading` | Heading | no | up to 60 characters |
| `intro` | Intro | no | up to 300 characters |

**Motion:** No entrance motion. People type here, so the form stays still and is usable the moment it appears.

**Example:**

```json
{
  "form": "showcase-example",
  "heading": "A short heading that says what the form is for",
  "intro": "A sentence or two that says what happens after the visitor sends the form."
}
```

## Numbered steps (`steps`)

A heading and a short numbered list that says what happens, step by step. It can end with an email line.

**Where it can go:** anywhere, up to 2 times.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Numbers in green on the left, text in a comfortable reading width.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `steps` | Steps | yes | 2 to 6 items |
| `steps[].lead` | Bold opening words | yes | up to 80 characters |
| `steps[].body` | Text | yes | up to 400 characters |
| `emailLabel` | Words before the email address. When given, the line shows the site's email address after these words. | no | up to 80 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that says what happens next",
  "steps": [
    {
      "lead": "The first step.",
      "body": "A sentence that describes the first step."
    },
    {
      "lead": "The second step.",
      "body": "A sentence that describes the second step."
    }
  ],
  "buttons": [
    {
      "action": {
        "label": "Ask about the first step",
        "href": "/contact"
      }
    }
  ]
}
```

## Policy sections (`legal-sections`)

A run of titled sections for a policy or terms page, with an optional line at the end such as a last-updated date.

**Where it can go:** anywhere, once; it sits close under the hero.

**Buttons of its own:** none. Policy text is read, not acted on; a button would distract from it.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Sections one after another in a comfortable reading width.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `sections` | Sections | yes | 1 to 20 items |
| `sections[].heading` | Section title | yes | up to 90 characters |
| `sections[].body` | Section text | yes | up to 3000 characters |
| `footnote` | Line at the end | no | up to 160 characters |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "sections": [
    {
      "heading": "A short title for the first section",
      "body": "Plain text that describes what this section covers."
    },
    {
      "heading": "A short title for the second section",
      "body": "More plain text for the second section."
    }
  ],
  "footnote": "A short line at the end of the page"
}
```

## Video (`video`)

One video from YouTube or Vimeo, with a title and a short caption. It plays on the page when a visitor presses play.

**Where it can go:** anywhere, up to 4 times.

**Needs JavaScript:** The play button swaps in the player only when it is pressed, so nothing loads from YouTube or Vimeo before that.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `wide` (default): As wide as the page column.
- `inset`: Narrower and centered, the width of a reading column.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `url` | Video address. A YouTube or Vimeo address. | yes | a YouTube or Vimeo address |
| `title` | Title | yes | up to 80 characters |
| `caption` | Caption | no | up to 200 characters |
| `poster` | Cover picture. Shown before play. Without one the video shows a plain dark panel. | no | a picture under /images/ with real alt text, shape 16:9 |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "url": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
  "title": "A short title that says what the video shows",
  "caption": "A sentence that says what to expect before pressing play."
}
```

## Video grid (`video-grid`)

Two to six videos from YouTube or Vimeo side by side, each with a title and a short caption.

**Where it can go:** anywhere, up to 2 times.

**Needs JavaScript:** The play button swaps in the player only when it is pressed, so nothing loads from YouTube or Vimeo before that.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `two-column` (default): The videos sit in two columns (one column on phones).
- `three-column`: The videos sit in three columns on wide screens (with three or more videos), two on tablets, one on phones.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading. Names the group of videos for everyone, including screen reader users. | yes | up to 90 characters |
| `videos` | Videos | yes | 2 to 6 items |
| `videos[].url` | Video address. A YouTube or Vimeo address. | yes | a YouTube or Vimeo address |
| `videos[].title` | Title | yes | up to 80 characters |
| `videos[].caption` | Caption | no | up to 200 characters |
| `videos[].poster` | Cover picture | no | a picture under /images/ with real alt text, shape 16:9 |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that introduces the videos",
  "videos": [
    {
      "url": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      "title": "A short title for the first video",
      "caption": "A sentence about the first video."
    },
    {
      "url": "https://vimeo.com/1084537",
      "title": "A short title for the second video",
      "caption": "A sentence about the second video."
    },
    {
      "url": "https://youtu.be/aqz-KE-bpKQ",
      "title": "A short title for the third video",
      "caption": "A sentence about the third video."
    }
  ]
}
```

## Photo with text (`photo-text`)

One photo beside a heading, a few paragraphs and an optional button. Good for an about section, a place or a service.

**Where it can go:** anywhere, up to 4 times.

**Buttons of its own:** up to 1, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `photo-start` (default): The photo sits on the left on wide screens, the text on the right. On phones the photo is above the text.
- `photo-end`: The photo sits on the right on wide screens, the text on the left. On phones the photo is above the text.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `image` | Photo. Cropped to a 4 by 3 shape. | yes | a picture under /images/ with real alt text, shape 4:3 |
| `heading` | Heading | yes | up to 90 characters |
| `paragraphs` | Paragraphs | yes | 1 to 4 items |
| `paragraphs[].text` | Paragraph | yes | up to 600 characters |
| `action` | Button | no | button words up to 40 characters, a link, and optionally its look (button or link) |
| `buttons` | Buttons | no | 0 to 1 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "image": {
    "src": "/images/examples/vase-and-pears.jpg",
    "alt": "Abstract still life: a pale vase and two pears in soft window light"
  },
  "heading": "A short heading that says what the photo is about",
  "paragraphs": [
    {
      "text": "A few sentences that tell the story behind the photo in plain words."
    },
    {
      "text": "A second paragraph for the detail a visitor would ask about next."
    }
  ],
  "action": {
    "label": "A short button label",
    "href": "/contact"
  }
}
```

## Photo gallery (`gallery`)

Two to twelve photos in a grid, each with an optional caption. The photos do not open larger.

**Where it can go:** anywhere, up to 2 times.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `three-column` (default): The photos sit three across on wide screens and two across on tablets and phones.
- `two-column`: The photos sit two across on wide screens and tablets, and one across on phones.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading. Names the group of photos for everyone, including screen reader users. | yes | up to 90 characters |
| `intro` | Introduction | no | up to 280 characters |
| `photos` | Photos | yes | 2 to 12 items |
| `photos[].image` | Photo. Cropped to a 3 by 2 shape. | yes | a picture under /images/ with real alt text, shape 3:2 |
| `photos[].caption` | Caption | no | up to 140 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that names the photos",
  "intro": "A sentence that says what the photos show.",
  "photos": [
    {
      "image": {
        "src": "/images/examples/vase-and-pears.jpg",
        "alt": "Abstract still life: a pale vase and two pears in soft window light"
      },
      "caption": "A short caption for the first photo."
    },
    {
      "image": {
        "src": "/images/examples/bowl-and-lemons.jpg",
        "alt": "Abstract still life: a shallow bowl with three lemons on a pale table"
      },
      "caption": "A short caption for the second photo."
    },
    {
      "image": {
        "src": "/images/examples/jug-and-cups.jpg",
        "alt": "Abstract still life: a tall jug beside two small cups in morning light"
      }
    },
    {
      "image": {
        "src": "/images/examples/stacked-books.jpg",
        "alt": "Abstract still life: a stack of books with a round glass paperweight on top"
      },
      "caption": "A short caption for the fourth photo."
    },
    {
      "image": {
        "src": "/images/examples/candle-and-plate.jpg",
        "alt": "Abstract still life: a candle in front of a plate, with a long soft shadow"
      },
      "caption": "A short caption for the fifth photo."
    },
    {
      "image": {
        "src": "/images/examples/window-light.jpg",
        "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
      }
    }
  ]
}
```

## Latest posts (`latest-posts`)

The newest blog posts, with a heading and an optional link to all of them. It updates by itself when a post is added, and is left out of the page while there is no post.

**Where it can go:** anywhere, once.

**Buttons of its own:** up to 1, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `cards` (default): Each post is a card with its photo on top (a tinted panel with the date when it has no photo), then the date, title and summary.
- `list`: Each post is a row with its date, title and summary, divided by soft lines.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `intro` | Introduction | no | up to 200 characters |
| `count` | How many posts. From 1 to 6. Three when left empty. | no | a whole number from 1 to 6 |
| `action` | Link to all posts | no | button words up to 40 characters, a link, and optionally its look (button or link) |
| `buttons` | Buttons | no | 0 to 1 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading for the newest posts",
  "intro": "One sentence that says what the posts are about.",
  "count": 3,
  "action": {
    "label": "All posts →",
    "href": "/blog"
  }
}
```

## Post index (`post-index`)

The list of every blog post, newest first, ten to a page, with links to newer and older pages. It belongs on the blog page only, once.

**Where it can go:** anywhere, once; it sits close under the hero.

**Buttons of its own:** none. A paged list of posts is read through; each post is its own link.

**Variants** (set with `variant`; the first is used when it is left out):

- `list` (default): Each post is a row with its date, title and summary, divided by soft lines.
- `cards`: The posts are cards in a grid, each with its photo on top (a tinted panel with the date when it has no photo).

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `emptyText` | Text while there are no posts. Shown on the blog page when no post is live yet. | yes | up to 160 characters |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "emptyText": "No posts yet. The first one is on its way."
}
```

## Business details (`business-details`)

A heading and the business's address, phone, email and opening hours, read from the business details settings (business.json), so they are written once and stay the same everywhere. Parts that are empty are left out.

**Where it can go:** anywhere, once.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `columns` (default): Address, contact and hours side by side on wide screens, stacked on phones.
- `compact`: Address, contact and hours in one narrow column.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "Where to find me"
}
```

## Video list (`video-list`)

The newest videos from your Videos collection, side by side, each with its title and caption. Add videos in the collection; this block shows them.

**Where it can go:** anywhere, up to 2 times.

**Needs JavaScript:** The play button swaps in the player only when it is pressed, so nothing loads from YouTube or Vimeo before that.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `two-column` (default): The videos sit in two columns (one column on phones).
- `three-column`: The videos sit in three columns on wide screens (with three or more videos), two on tablets, one on phones.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading. Names the group of videos for everyone, including screen reader users. | yes | up to 90 characters |
| `intro` | Intro | no | up to 240 characters |
| `count` | How many. The newest this many videos are shown. Twelve when left empty. | no | a whole number from 1 to 24 |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that introduces the videos",
  "intro": "A sentence that says what the videos are about.",
  "count": 6
}
```

## Podcast episodes (`episode-list`)

The newest episodes from your Podcast episodes collection, each with its date and summary. Add episodes in the collection; this block shows them.

**Where it can go:** anywhere, up to 2 times.

**Needs JavaScript:** The play button swaps in the Spotify or Apple Podcasts player only when it is pressed, so nothing loads from them before that.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `list` (default): One row per episode with its player beside the text on wide screens (below it on phones).
- `compact`: One row per episode with its date and a link that opens the episode on Spotify or Apple Podcasts. No player.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading. Names the list of episodes for everyone, including screen reader users. | yes | up to 90 characters |
| `intro` | Intro | no | up to 240 characters |
| `count` | How many. The newest this many episodes are shown. Ten when left empty. | no | a whole number from 1 to 24 |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that introduces the episodes",
  "intro": "A sentence that says what the show is about.",
  "count": 3
}
```

## Testimonials (`testimonials`)

Quotes from named clients, taken from your Testimonials collection in the order you set there. Every quote shows who said it.

**Where it can go:** anywhere, up to 2 times.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `grid` (default): The quotes sit in cards, two across on tablets and three across on wide screens (one column on phones).
- `feature`: The first quote is large, in the accent serif. Any others sit in a row beneath it.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `count` | How many. The first this many quotes are shown. All of them (up to twelve) when left empty. | no | a whole number from 1 to 12 |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading above what clients say",
  "count": 3
}
```

## Team (`team`)

The people from your Team collection, in the order you set there, with a photo, name, role and short bio.

**Where it can go:** anywhere, once.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `grid` (default): A card per person with a tall photo (a tinted panel with their initials when there is no photo), name, role and bio.
- `list`: Names and roles in two columns, no photos.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `intro` | Intro | no | up to 240 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that introduces the people",
  "intro": "A sentence about who you work with."
}
```

## Catalog (`catalog`)

Every piece in your catalog as a card with its photo, name and price estimate, with filters, a count and a Show more button. A card with two or more photos shows its second photo when a mouse rests on it or the keyboard reaches it; that photo loads only then, and on a touch screen the card stays as it is. Each card opens the piece's own page, where the visitor swipes or steps through the photos, opens them larger, chooses options and asks for a quote. Without JavaScript every piece is listed. It is left out of the page while no piece is visible.

**Where it can go:** anywhere, once.

**Needs JavaScript:** The filter bar, the count, the empty state and Show more need JavaScript; they show and hide the cards the server already drew, so the whole catalog still lists without it.

**Buttons of its own:** none. Each card is its own link, and the filters and Show more sit there already.

**Variants** (set with `variant`; the first is used when it is left out):

- `grid` (default): Four cards across on wide screens and two on phones: a tall photo, the name and a price estimate.
- `showcase`: Three larger cards across on wide screens and one on phones, with the name set larger and a quiet line of facts under it.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `intro` | Introduction | no | up to 280 characters |

**Motion:** No entrance motion. The filter bar reveals and hides cards itself, so the grid stays still and never moves under the visitor's pointer.

**Example:**

```json
{
  "heading": "A short heading for the catalog",
  "intro": "A sentence that says what the pieces are and how to narrow them down."
}
```

## Quote builder (`quote-builder`)

A panel where the visitor picks a piece, chooses its options, sees the price estimate change and asks for a quote. Name a piece to preselect it; otherwise the visitor chooses from every visible piece. It is left out of the page while no piece is visible.

**Where it can go:** anywhere, once.

**Needs JavaScript:** The options, the changing estimate and the quote form need JavaScript. Without it the panel shows the contact route.

**Buttons of its own:** none. The quote form's own button is the action; another would compete with it.

**Variants** (set with `variant`; the first is used when it is left out):

- `panel` (default): One centred panel with the heading and introduction above the builder.
- `beside`: The heading and introduction on the left, the builder panel on the right (stacked on phones).

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `intro` | Introduction | no | up to 280 characters |
| `item` | Piece. The piece to preselect. Leave empty to let the visitor choose. | no | the slug of a live catalog piece |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that invites a quote request",
  "intro": "A sentence that says what the visitor can choose and what happens after they ask.",
  "item": "everyday-dinner-set-ash-glaze"
}
```

## Gift cards (`gift-card`)

Sells gift cards: the visitor chooses one of the amounts you list (or an amount of their own, if you allow one), says who it is for and pays on the payment company's own page. The amounts, the redeem wording and the terms come from the gift card settings, not from this block. While selling is off it shows a plain note that gift cards are not on sale. It can only be on a live page once the site's payments are set up.

**Where it can go:** anywhere, once.

**Needs JavaScript:** Choosing an amount, the form checks and the payment all need JavaScript. Without it the panel says so and gives the contact route.

**Buttons of its own:** none. The buy button is the action; another button would compete with it.

**Variants** (set with `variant`; the first is used when it is left out):

- `panel` (default): One centred column: the heading and introduction above the form panel, the redeem wording and terms below it.
- `beside`: The heading, introduction, redeem wording and terms on the left, the form panel on the right (stacked on phones).

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `intro` | Introduction | no | up to 280 characters |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that invites someone to give a gift card",
  "intro": "A sentence that says what the card is for and what happens after the buyer pays."
}
```

## Booking (`booking`)

Lets a visitor book a time: they choose one of your services, say how many people are coming, pick a day and a time for each session, leave their details and, where you ask for it, pay a deposit or the whole price on the payment company's own page. The services, hours, prices and wording come from the booking settings, not from this block, and every booking goes on your calendar. You can name a service to start with selected. It can only be on a live page once booking is connected for the site, and a page can hold one.

**Where it can go:** anywhere, once.

**Needs JavaScript:** Choosing a service, the times and the booking itself all need JavaScript. Without it the block lists the services and says how to get in touch.

**Buttons of its own:** none. The booking panel's own button is the action; another would compete with it.

**Variants** (set with `variant`; the first is used when it is left out):

- `panel` (default): One centred column: the heading and introduction above the booking panel, with the policy and the way to get in touch inside it.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `intro` | Introduction | no | up to 280 characters |
| `service` | Service to start with (its id in the booking settings) | no | up to 60 characters |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that invites someone to book",
  "intro": "A sentence that says what happens when they choose a time."
}
```

## Events (`event-list`)

The upcoming events from your Events collection, soonest first, each with its day, time, place and a short description. Events that have passed leave the list when the site is next published. Add events in the collection; this block shows them.

**Where it can go:** anywhere, once.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `list` (default): One row per event, divided by soft lines, with its day and time above its name, place and description.
- `cards`: The events are cards in a grid, each with its day and time, name, place and description.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading. Names the list of events for everyone, including screen reader users. | yes | up to 90 characters |
| `intro` | Intro | no | up to 240 characters |
| `emptyText` | Text while there are no events. Shown when no event is coming up. | yes | up to 160 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that introduces the events",
  "intro": "A sentence about what is coming up.",
  "emptyText": "No events yet"
}
```

## Special offer (`offer`)

An offer with a last day: a small line, a headline, a line of text and an optional button. After its last day the section is left out of the page.

**Where it can go:** anywhere, up to 2 times.

**Buttons of its own:** up to 1, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `panel` (default): The offer sits on a tinted panel across the column. On wide screens the button is on the right; on phones it is under the text.
- `plain`: The offer sits on the page with no panel, left-aligned, with the button under the text.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small heading | no | up to 40 characters |
| `heading` | Headline | yes | up to 80 characters |
| `body` | Paragraph | no | up to 240 characters |
| `action` | Button | no | button words up to 32 characters, a link, and optionally its look (button or link) |
| `endsOn` | Last day. The last day the offer shows. Leave empty for an offer with no end. | no | a date, YYYY-MM-DD |
| `buttons` | Buttons | no | 0 to 1 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "eyebrow": "A small line above it",
  "heading": "A headline for a limited offer",
  "body": "One or two plain sentences that say what the offer is and who it is for.",
  "action": {
    "label": "A short button label",
    "href": "/contact"
  }
}
```

## Before and after (`before-after`)

Pairs of photos that show a change: one before, one after, with a short line under each pair. The photos sit side by side; nothing slides.

**Where it can go:** anywhere, up to 2 times.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `side-by-side` (default): The two photos of a pair sit beside each other on every screen.
- `stacked`: The two photos of a pair sit beside each other on wide screens and tablets, and one above the other on phones, where each is larger.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Headline | yes | up to 90 characters |
| `intro` | Paragraph | no | up to 240 characters |
| `beforeWord` | Word over the first photo | yes | up to 20 characters |
| `afterWord` | Word over the second photo | yes | up to 20 characters |
| `pairs` | Pairs | yes | 1 to 6 items |
| `pairs[].before` | Photo before. Cropped to a 4 by 3 shape, the same as the photo after. | yes | a picture under /images/ with real alt text, shape 4:3 |
| `pairs[].after` | Photo after. Cropped to a 4 by 3 shape, the same as the photo before. | yes | a picture under /images/ with real alt text, shape 4:3 |
| `pairs[].caption` | Caption | no | up to 140 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading that names the change",
  "intro": "A sentence that says what the photos show.",
  "beforeWord": "Before",
  "afterWord": "After",
  "pairs": [
    {
      "before": {
        "src": "/images/examples/window-light.jpg",
        "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
      },
      "after": {
        "src": "/images/examples/vase-and-pears.jpg",
        "alt": "Abstract still life: a pale vase and two pears in soft window light"
      },
      "caption": "A short line that says what changed in the first pair."
    },
    {
      "before": {
        "src": "/images/examples/candle-and-plate.jpg",
        "alt": "Abstract still life: a candle in front of a plate, with a long soft shadow"
      },
      "after": {
        "src": "/images/examples/bowl-and-lemons.jpg",
        "alt": "Abstract still life: a shallow bowl with three lemons on a pale table"
      },
      "caption": "A short line that says what changed in the second pair."
    }
  ],
  "buttons": [
    {
      "action": {
        "label": "Book a time to talk it over",
        "href": "@booking"
      }
    }
  ]
}
```

## We're hiring (`hiring`)

Open jobs: a headline, a line of text, a list of jobs with a title and a line each, and one button. Hide the section when nothing is open.

**Where it can go:** anywhere, once.

**Buttons of its own:** up to 1, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `list` (default): One row per job, divided by soft lines. On wide screens the headline and the button sit beside the rows; on phones the button is under them.
- `cards`: The jobs are cards, two across on wide screens and tablets and one across on phones, with the button under them.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Headline | yes | up to 80 characters |
| `intro` | Paragraph | no | up to 300 characters |
| `jobs` | Jobs | yes | 1 to 10 items |
| `jobs[].title` | Name | yes | up to 80 characters |
| `jobs[].detail` | Line under the name | no | up to 200 characters |
| `action` | Button | no | button words up to 32 characters, a link, and optionally its look (button or link) |
| `buttons` | Buttons | no | 0 to 1 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short headline that says you are hiring",
  "intro": "One or two plain sentences about working here.",
  "jobs": [
    {
      "title": "The name of the first job",
      "detail": "A line with the hours, the place and what the work is."
    },
    {
      "title": "The name of the second job",
      "detail": "A line with the hours, the place and what the work is."
    }
  ],
  "action": {
    "label": "Ask about a job",
    "href": "/contact"
  }
}
```

## Price list (`price-list`)

A heading and a list of things with a price each, such as services, a menu or a price list. Each has a name, an optional line and a price.

**Where it can go:** anywhere, up to 4 times.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `list` (default): One column of rows: the name and its line on the left, the price on the right, with soft dividers. On wide screens the headline sits beside the rows.
- `two-column`: The rows sit in two columns on wide screens and tablets, read down one and then the other, and in one column on phones.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Headline | yes | up to 90 characters |
| `intro` | Paragraph | no | up to 240 characters |
| `items` | Items | yes | 1 to 30 items |
| `items[].name` | Name | yes | up to 60 characters |
| `items[].detail` | Line under the name | no | up to 140 characters |
| `items[].price` | Price | yes | up to 24 characters |
| `note` | Line at the end | no | up to 160 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** Rises gently into place as it scrolls into view (it shows at once for visitors who prefer reduced motion).

**Example:**

```json
{
  "heading": "A short heading for the price list",
  "intro": "A sentence that says what the prices cover.",
  "items": [
    {
      "name": "A short name for the first thing",
      "detail": "A line that says what is included.",
      "price": "$00"
    },
    {
      "name": "A short name for the second thing",
      "price": "$00.00"
    },
    {
      "name": "A short name for the third thing",
      "detail": "A line that says what is included.",
      "price": "from $00"
    },
    {
      "name": "A longer name for the fourth thing, with one more detail",
      "detail": "A line that says what is included, and what a visitor should know before asking.",
      "price": "$000"
    }
  ],
  "note": "A small line about the prices, such as what is extra."
}
```

## The top of the page (`page-hero`)

The top of an inner page: a small line above, the page headline and a short introduction, with a quarter of the logo ring and a soft glow in the corner.

**Where it can go:** first on the page, once. This is one of this site's own blocks.

**Buttons of its own:** none. It has its own buttons; another would compete with them.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Left-aligned, with the ring and a green glow in the top-right corner.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small line above the headline | no | up to 60 characters |
| `title` | Headline. The page's one main heading. | yes | up to 90 characters |
| `intro` | Introduction | no | up to 400 characters |
| `introLink` | Link inside the introduction. Sits right after the introduction text; the words that follow it go in 'After the link'. | no | button words up to 80 characters, a link, and optionally its look (button or link) |
| `introAfter` | After the link | no | up to 120 characters |
| `cta` | Button. The address @booking means your booking link. A button that opens the editor to try shows only while that is turned on. | no | button words up to 60 characters, a link, and optionally its look (button or link) |
| `fallbackCta` | Button when trying the editor is off | no | a group of fields |
| `fallbackCta.label` | Button words | yes | up to 60 characters |
| `fallbackCta.href` | Address. Written as /contact?topic=website, so the contact form knows what it is about. | yes | up to 80 characters |

**Motion:** No entrance motion. The first block is the first paint, and the ring and glow are static (STYLE-GUIDE §7.25).

**Example:**

```json
{
  "eyebrow": "A short line that sets the scene",
  "title": "A headline that says what this page is about",
  "intro": "One or two sentences that say more about the page."
}
```

## Closing call (`closing-call`)

The last block of a page: a heading (one line, or two in the second voice), an optional sentence, the call button and an optional second link, blended into the page by a soft glow.

**Where it can go:** last on the page, once. This is one of this site's own blocks.

**Buttons of its own:** none. It already holds two buttons of its own.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Left-aligned, with a soft seam glow along its top edge.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Headline, one line. Use this, or the first and second lines below. | no | up to 90 characters |
| `line1` | Headline, first line | no | up to 60 characters |
| `line2` | Headline, second line | no | up to 80 characters |
| `body` | Sentence under the heading | no | up to 240 characters |
| `cta` | Button. The address @booking means your booking link. | yes | button words up to 60 characters, a link, and optionally its look (button or link) |
| `secondary` | Second link | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "line1": "A first line in the heading voice.",
  "line2": "A second line in the other voice.",
  "body": "One sentence that says what happens next.",
  "cta": {
    "label": "A label that says what the button does",
    "href": "@booking"
  },
  "secondary": {
    "label": "Or send a quick note →",
    "href": "/contact"
  }
}
```

## The top of Home (`home-hero`)

The home page's first screen: a small line, the two-voice headline, a short pitch, the price line, the main button with a link beside it, a small credit, and a drawn picture of the editor at work on a stand-in shop.

**Where it can go:** first on the page, once. This is one of this site's own blocks.

**Buttons of its own:** none. It has its own button and link; another would compete with them.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Words on the left, the picture on the right (below the words on phones), with the logo's ring behind the picture.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small line above the headline | yes | up to 80 characters |
| `line1` | Headline, first line | yes | up to 60 characters |
| `line2` | Headline, second line | yes | up to 60 characters |
| `subhead` | Pitch under the headline | yes | up to 240 characters |
| `priceLine` | Price line | yes | up to 100 characters |
| `cta` | Main button. Opens the page so a visitor can try editing it. While that is turned off, the link beside it is the main button. | yes | button words up to 40 characters, a link, and optionally its look (button or link) |
| `link` | Link beside the button. The address @booking means your booking link. While trying the editor is off, this is the main button. | yes | button words up to 60 characters, a link, and optionally its look (button or link) |
| `credit` | Small credit | yes | up to 60 characters |
| `picture` | The picture of the editor at work. All words in it are invented stand-ins for a made-up shop; never a real business. | yes | a group of fields |
| `picture.ariaLabel` | What the picture shows, for screen readers | yes | up to 300 characters |
| `picture.shop` | The stand-in shop's name | yes | up to 30 characters |
| `picture.shopHeadline` | The shop's headline, before the edit | yes | up to 60 characters |
| `picture.tapLabel` | Label on the tapped headline | yes | up to 20 characters |
| `picture.tiles` | Buttons drawn in the picture | yes | 3 to 3 items |
| `picture.tiles[].label` | Button name | yes | up to 20 characters |
| `picture.typed` | The typed line (a visitor can type over it) | yes | up to 32 characters |
| `picture.inputLabel` | Name of the field a visitor types in, for screen readers | yes | up to 80 characters |
| `picture.chipFigure` | Small tag, first line | yes | up to 30 characters |
| `picture.chipText` | Small tag, second line | yes | up to 40 characters |

**Motion:** No entrance motion. Keeps this site's own load moment (STYLE-GUIDE §5, §9): the tap, the sheet, the typed line and the chip appear in order once, CSS only; the first block never waits on scroll.

**Example:**

```json
{
  "eyebrow": "A short line that sets the scene.",
  "line1": "A first line in the heading voice",
  "line2": "and a second in the other.",
  "subhead": "Two sentences that say what you build and how it works for the client.",
  "priceLine": "One line about what it costs.",
  "cta": {
    "label": "Try editing this site →",
    "href": "/?try-it"
  },
  "link": {
    "label": "Book a free 20-minute call →",
    "href": "@booking"
  },
  "credit": "Your names here",
  "picture": {
    "ariaLabel": "A shop's page with its headline tapped, the editor's sheet open and a new line typed in, then a chip that says it was checked.",
    "shop": "Corner Loaf",
    "shopHeadline": "Fresh bread, baked at dawn",
    "tapLabel": "Tap",
    "tiles": [
      {
        "label": "Text"
      },
      {
        "label": "Image"
      },
      {
        "label": "Style"
      }
    ],
    "typed": "Open Saturdays now, 8 to 2",
    "inputLabel": "Type a new line for the shop's page",
    "chipFigure": "Checked",
    "chipText": "Then it's live"
  }
}
```

## What I'm installing now (`home-installing`)

A heading with the things an owner says and what the system does, the app's phone screens, and a line with a link.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. It ends with a link of its own.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading, talk pairs, phone screens and a line, in one column, then two, then three as the screen widens.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small line above the heading | yes | up to 60 characters |
| `heading` | Headline | yes | up to 100 characters |
| `pairs` | What is said, and what happens | yes | 1 to 5 items |
| `pairs[].said` | What the owner says | yes | up to 140 characters |
| `pairs[].result` | What the system does | yes | up to 140 characters |
| `screens` | Phone screens | yes | 1 to 4 items |
| `screens[].image` | Screen. A phone screenshot, shown at its own shape, never cropped. | yes | a picture under /images/ with real alt text, shape 4:5 |
| `screens[].label` | Name | yes | up to 30 characters |
| `screensLabel` | Name of the swipe row, for screen readers | yes | up to 60 characters |
| `screensNote` | Line under the screens | yes | up to 30 characters |
| `line` | Closing sentence | yes | up to 320 characters |
| `link` | Link under the sentence | no | button words up to 60 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4): the talk pairs play once in view.

**Example:**

```json
{
  "eyebrow": "What I'm working on now",
  "heading": "A heading that names the system",
  "pairs": [
    {
      "said": "“Something the owner says.”",
      "result": "What the system does."
    }
  ],
  "screens": [
    {
      "image": {
        "src": "/images/examples/vase-and-pears.jpg",
        "alt": "Abstract still life: a pale vase and two pears in soft window light"
      },
      "label": "Today"
    }
  ],
  "screensLabel": "A name for this row of app screens",
  "screensNote": "Demo data",
  "line": "One sentence about how it is set up and handed over.",
  "link": {
    "label": "See how it works →",
    "href": "/contact"
  }
}
```

## The two doors (`home-doors`)

Two ways to start, one card each: the offer's name, a line and a button. "Say hello" in the menu lands here.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#hello` (links can point to it; it cannot be changed).

**Buttons of its own:** none. Each door has its own link already.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Two doors side by side (stacked on phones); each swings open on hover or focus.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `label` | Name of this part, for screen readers. This part shows no heading of its own. | yes | up to 60 characters |
| `doors` | Doors. One card each: the offer's name, a line about it and a button. Two side by side (stacked on phones). | yes | 1 to 4 items |
| `doors[].name` | Offer name | yes | up to 60 characters |
| `doors[].line` | Line under the name | yes | up to 260 characters |
| `doors[].button` | Button words | yes | up to 40 characters |
| `doors[].href` | Button address. Written as /contact?topic=website, so the contact form knows what it is about. | yes | up to 80 characters |
| `tryLink` | Link under the doors. Optional. It opens the page so a visitor can try editing it, and shows only while that is turned on. | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own door swing and one-moment-per-section motion (STYLE-GUIDE §9.4).

**Example:**

```json
{
  "label": "Two ways to start",
  "doors": [
    {
      "name": "A first offer",
      "line": "One line about the offer, in plain words.",
      "button": "Start here →",
      "href": "/contact"
    },
    {
      "name": "A second offer",
      "line": "One line about the other offer.",
      "button": "See more →",
      "href": "/about"
    }
  ],
  "tryLink": {
    "label": "Try editing this site →",
    "href": "/?try-it"
  }
}
```

## The editing demo videos (`try-showcase`)

A heading, two short videos of the try-it demo (one on a phone, one on a computer) in one sliding row, a line under them and three steps that each open the demo at the right place. A video starts only when the visitor presses Play; with reduced motion each video is its still pictures instead. The words are in the pictures; their text is the site's showcase script. It can also draw one edit as a small before-and-after picture (a made-up shop's page, what the owner says, the page after, two checks and a Live chip) with a note under it.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The phone video beside the computer video in one sliding row (a swipe row on a phone), the line, then the steps. With the before-and-after picture, the picture opens the section on a phone and sits beside the steps on a wide screen.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 80 characters |
| `videos` | The two videos | yes | 2 to 2 items |
| `videos[].which` | Which video. Which recording this shows. Huston Logic records them again when the editor changes. | yes | one of "phone", "computer" |
| `videos[].videoLabel` | Name of the video, for screen readers | yes | up to 80 characters |
| `videos[].posterAlt` | What the picture before Play shows | yes | up to 200 characters |
| `rowLabel` | Name of the sliding row, for screen readers | yes | up to 60 characters |
| `stillAlt` | What each still picture says, for screen readers. {video}, {n}, {total} and {words} fill in by themselves. | yes | up to 120 characters |
| `typedLabel` | Words before what a video types. {typed} fills in by itself. | yes | up to 40 characters |
| `line` | One line under both videos | yes | up to 160 characters |
| `tryHeading` | Words over the steps | yes | up to 40 characters |
| `steps` | The steps to try | yes | 1 to 5 items |
| `steps[].link` | Step to try. An address like /?try-it=headline opens the editor to try at that screen. While that is turned off, the step is plain words. | yes | button words up to 60 characters, a link, and optionally its look (button or link) |
| `readLabel` | Words that open the text version of the videos' words | yes | up to 40 characters |
| `example` | The before-and-after picture. One edit drawn start to finish: a made-up shop's page before, what the owner says, the page after, two checks and a Live chip. Leave it out and the section shows no picture. Every word in the picture is one field; a screen reader reads the picture once, as the sentence in "Sentence that reads the whole picture". | no | a group of fields |
| `example.ariaLabel` | Sentence that reads the whole picture, for screen readers | yes | up to 400 characters |
| `example.shop` | Name of the made-up shop | yes | up to 40 characters |
| `example.beforeLabel` | Label on the first page | yes | up to 20 characters |
| `example.beforeLine` | Line on the first page | yes | up to 60 characters |
| `example.sayLabel` | Label over what the owner says | yes | up to 20 characters |
| `example.said` | What the owner says | yes | up to 80 characters |
| `example.afterLabel` | Label on the second page | yes | up to 20 characters |
| `example.afterLine` | Line on the second page | yes | up to 60 characters |
| `example.accessibilityCheck` | First check | yes | up to 40 characters |
| `example.securityCheck` | Second check | yes | up to 40 characters |
| `example.liveChip` | Tag when the change is live | yes | up to 20 characters |
| `example.note` | Small line under the picture | yes | up to 80 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. The section's one moment is its before-and-after picture, played once in view (STYLE-GUIDE §9.4); a video starts only when the visitor presses Play.

**Example:**

```json
{
  "heading": "A heading about the demo",
  "videos": [
    {
      "which": "phone",
      "videoLabel": "Video: editing a page on a phone",
      "posterAlt": "What the picture before Play shows"
    },
    {
      "which": "computer",
      "videoLabel": "Video: editing a page on a computer",
      "posterAlt": "What the picture before Play shows"
    }
  ],
  "rowLabel": "The editing demo videos",
  "stillAlt": "{video}, beat {n} of {total}: {words}",
  "typedLabel": "Typed: {typed}",
  "line": "One line under both videos.",
  "tryHeading": "Try it yourself:",
  "steps": [
    {
      "link": {
        "label": "First step to try.",
        "href": "/?try-it=headline"
      }
    },
    {
      "link": {
        "label": "Second step to try.",
        "href": "/?try-it=style"
      }
    },
    {
      "link": {
        "label": "Third step to try.",
        "href": "/?try-it=sample"
      }
    }
  ],
  "readLabel": "Read what happens",
  "example": {
    "ariaLabel": "A made-up shop's website before and after one change. Before: Open Saturday 8 to 12. The owner says: Change Saturday to 9 to 2. The change is checked for accessibility and security. After, live: Open Saturday 9 to 2.",
    "shop": "Corner Loaf",
    "beforeLabel": "Before",
    "beforeLine": "Open Saturday 8 to 12",
    "sayLabel": "You say",
    "said": "Change Saturday to 9 to 2.",
    "afterLabel": "After",
    "afterLine": "Open Saturday 9 to 2",
    "accessibilityCheck": "Accessibility checked",
    "securityCheck": "Security checked",
    "liveChip": "Live",
    "note": "Corner Loaf is a made-up shop."
  }
}
```

## Why hire me (`home-why`)

A two-voice heading and a paragraph, the checks every build passes on a track, a callout and three points.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading and paragraph side by side, then the check track, a tinted callout and a row of three points.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small line above the heading | yes | up to 60 characters |
| `line1` | Headline, first line | yes | up to 80 characters |
| `line2` | Headline, second line | yes | up to 80 characters |
| `body` | Paragraph | yes | up to 600 characters |
| `stops` | The checks, in order. The last one usually has no line under it: the dot rests there. | yes | 2 to 10 items |
| `stops[].title` | Title | yes | up to 60 characters |
| `stops[].line` | Line under the title | no | up to 100 characters |
| `callout` | Callout | yes | up to 200 characters |
| `points` | Three points | yes | 1 to 3 items |
| `points[].title` | Title | yes | up to 40 characters |
| `points[].body` | Sentence | yes | up to 140 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4): the dot travels the track once in view.

**Example:**

```json
{
  "eyebrow": "Why hire me",
  "line1": "A first line in the heading voice.",
  "line2": "A second line in the other voice.",
  "body": "A paragraph that says why the checks matter.",
  "stops": [
    {
      "title": "It builds clean.",
      "line": "On a fresh machine, not only mine."
    },
    {
      "title": "Then it goes live."
    }
  ],
  "callout": "One sentence that backs up the checks.",
  "points": [
    {
      "title": "You work with me.",
      "body": "The person on the call is the person doing the work."
    }
  ]
}
```

## Client proof (`home-proof`)

A heading with a tag, the client quotes chosen for the home page, a row of survey scores and two case-study teasers with a screenshot each.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. Each teaser is its own link.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading and tag, three quotes, score chips, then two teaser cards side by side.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 80 characters |
| `tag` | Tag beside the heading | yes | up to 60 characters |
| `quotesLabel` | Name of the quotes' swipe row, for screen readers | yes | up to 40 characters |
| `stats` | Survey scores | yes | 1 to 5 items |
| `stats[].value` | Figure | yes | up to 20 characters |
| `stats[].label` | What it measures | yes | up to 60 characters |
| `footnote` | Small print | yes | up to 120 characters |
| `teasers` | Case-study teasers | yes | 1 to 4 items |
| `teasers[].name` | Project | yes | up to 60 characters |
| `teasers[].body` | One sentence | yes | up to 200 characters |
| `teasers[].link` | Link. Usually a project on Past work, written /past-work#name. | yes | button words up to 40 characters, a link, and optionally its look (button or link) |
| `teasers[].image` | Screenshot. Shown at its own shape, never cropped. | yes | a picture under /images/ with real alt text, shape 16:9 |

**Motion:** No entrance motion. Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4): the score chips pop in once in view.

**Example:**

```json
{
  "heading": "What clients said afterward",
  "tag": "Custom systems, 2024 to 2025",
  "quotesLabel": "Client quotes",
  "stats": [
    {
      "value": "3 of 3",
      "label": "met the goals set at kickoff"
    }
  ],
  "footnote": "From client wrap-up surveys. A small sample, I know.",
  "teasers": [
    {
      "name": "Hideout Fitness",
      "body": "An owner dashboard for retention, revenue and profit by coach and client.",
      "link": {
        "label": "Read the project →",
        "href": "/past-work#hideout-fitness"
      },
      "image": {
        "src": "/images/examples/vase-and-pears.jpg",
        "alt": "Abstract still life: a pale vase and two pears in soft window light"
      }
    }
  ]
}
```

## The two of us (`home-about`)

Portraits side by side, a heading, one paragraph and a link to the About page.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. It ends with a link of its own.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The portraits on the left, words on the right (portraits first on phones). Holds 1 to 2 in `portraits`.
- `three-or-four`: Three or four portraits, every second one a little lower, with the words beside them on a wide screen and under them on a smaller one. Holds 3 to 4 in `portraits`.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `portraits` | Portraits. Shown side by side, every second one a little lower. | yes | 1 to 4 items |
| `portraits[].image` | Portrait | yes | a picture under /images/ with real alt text, shape 4:5 |
| `heading` | Heading | yes | up to 60 characters |
| `body` | Paragraph | yes | up to 400 characters |
| `link` | Link | yes | a group of fields |
| `link.label` | Link text | yes | up to 40 characters |
| `link.href` | Link | yes | a link (see Page rules) |

**Motion:** No entrance motion. No motion here: the first screen holds this page's one moment of the two of us.

**Example:**

```json
{
  "portraits": [
    {
      "image": {
        "src": "/images/examples/window-light.jpg",
        "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
      }
    },
    {
      "image": {
        "src": "/images/examples/vase-and-pears.jpg",
        "alt": "Abstract still life: a pale vase and two pears in soft window light"
      }
    },
    {
      "image": {
        "src": "/images/examples/window-light.jpg",
        "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
      }
    },
    {
      "image": {
        "src": "/images/examples/vase-and-pears.jpg",
        "alt": "Abstract still life: a pale vase and two pears in soft window light"
      }
    }
  ],
  "heading": "Hi, I'm Grant.",
  "body": "Two sentences about who I am and why I started the business.",
  "link": {
    "label": "More about me →",
    "href": "/about"
  }
}
```

## Sample sites on Home (`home-samples`)

A heading, a line, a link to all the sample sites and, for each sample, its picture with its name and trade. Each one links to that sample.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. It ends with a link of its own.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A grid of sample pages, two across on a phone and three across on a wide screen; the whole card is one link.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Headline | yes | up to 80 characters |
| `line` | Line under the heading | yes | up to 200 characters |
| `link` | Link to all the samples | no | button words up to 40 characters, a link, and optionally its look (button or link) |
| `items` | Samples. Each picture goes with the sample's address. Huston Logic makes the pictures. | yes | 2 to 8 items |
| `items[].name` | Name | yes | up to 60 characters |
| `items[].trade` | What it is, in a few words | yes | up to 60 characters |
| `items[].href` | Sample site | yes | a link (see Page rules) |

**Motion:** No entrance motion. This section has no motion of its own (STYLE-GUIDE §9.4); the cards lift a little on hover and focus.

**Example:**

```json
{
  "heading": "Sample sites, each with its own look.",
  "line": "One line that says what the samples are.",
  "link": {
    "label": "See the sample sites →",
    "href": "/demos"
  },
  "items": [
    {
      "name": "Example Business",
      "trade": "A made-up trade",
      "href": "/demos/therapy"
    },
    {
      "name": "Another Business",
      "trade": "Another made-up trade",
      "href": "/demos/fitness"
    }
  ]
}
```

## The contact form and booking (`contact-panel`)

The booking column (the scheduler button, with a drawing of the note's path beside the form) next to the note form.

**Where it can go:** anywhere, once; it sits close under the hero. This is one of this site's own blocks.

**Needs JavaScript:** The note form is a client component: it checks the answers, loads the bot check on focus and posts the note.

**Buttons of its own:** none. The form's own send button is the action; another would compete with it.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Booking column on the left, the note form on the right (form first on phones).

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Booking heading | yes | up to 60 characters |
| `body` | Booking sentence | yes | up to 240 characters |
| `buttonLabel` | Booking button words | yes | up to 40 characters |
| `unsetNote` | Note shown until a booking link is set. Seen only while there is no booking link yet. | yes | up to 80 characters |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4): the form has no entrance, the path drawing plays once.

**Example:**

```json
{
  "heading": "Book a 20-minute call",
  "body": "Pick a time that works. Tell me what you need and I'll tell you whether there's a sensible next step.",
  "buttonLabel": "Pick a time →",
  "unsetNote": "Booking link not set yet."
}
```

## What happens next (`contact-next`)

A heading and a numbered list of what happens after a note is sent, then a line with the site's email address.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A numbered list with green numerals, then the email line.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `steps` | Steps | yes | 1 to 5 items |
| `steps[].lead` | Bold start of the step | yes | up to 80 characters |
| `steps[].body` | Rest of the step | yes | up to 240 characters |
| `emailLabel` | Words before the email address | yes | up to 40 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "What happens next",
  "steps": [
    {
      "lead": "An automatic reply",
      "body": "reaches you right away, so you know it arrived."
    }
  ],
  "emailLabel": "Prefer email?"
}
```

## The privacy statement (`privacy-text`)

The privacy statement: one paragraph that ends with the site's email address, then the date it was last updated.

**Where it can go:** anywhere, once; it sits close under the hero. This is one of this site's own blocks.

**Buttons of its own:** none. Policy text is read, not acted on; a button would distract from it.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): One paragraph at reading width.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `body` | Statement. It runs on into the site's email address, so end it with the words that lead there. | yes | up to 1600 characters |
| `lastUpdated` | Last updated line | yes | up to 60 characters |

**Motion:** No entrance motion. Plain text with no motion of its own (STYLE-GUIDE §9.4); it shows at once.

**Example:**

```json
{
  "body": "A short statement of what is collected and why. To have your information deleted, email",
  "lastUpdated": "Last updated November 15, 2026."
}
```

## The article list (`insights-index`)

The article list on Insights: a row of categories once there are articles, and until then one line with a link to ask a question.

**Where it can go:** anywhere, once; it sits close under the hero. This is one of this site's own blocks.

**Buttons of its own:** none. It has its own link to ask a question.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The category row (when there are articles), then the line.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `categories` | Categories. Shown only once there are articles. The first is the active one. | yes | 1 to 10 items |
| `categories[].text` | Category | yes | up to 40 characters |
| `emptyText` | Line shown while there are no articles | yes | up to 160 characters |
| `askLink` | Link after that line | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Plain list and text with no motion of its own (STYLE-GUIDE §9.4); it shows at once.

**Example:**

```json
{
  "categories": [
    {
      "text": "All"
    },
    {
      "text": "Websites"
    }
  ],
  "emptyText": "Nothing here yet. Got a question you'd like answered?",
  "askLink": {
    "label": "Ask me →",
    "href": "/contact"
  }
}
```

## Text section (`text-section`)

A heading and one paragraph, with an optional link inside the paragraph, a link under it or a call button, and a fading line above if wanted.

**Where it can go:** anywhere, up to 12 times. This is one of this site's own blocks.

**Buttons of its own:** none. It has its own button and links already.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading, then the paragraph at a readable line length.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `divider` | Fading line above the heading | no | yes or no |
| `width` | Line length of the paragraph | yes | one of "intro", "measure" |
| `body` | Paragraph. The step names fill in by themselves. | yes | up to 800 characters |
| `inlineLink` | Link inside the paragraph. Sits right after the paragraph text; anything that follows it goes in 'After the link'. | no | button words up to 60 characters, a link, and optionally its look (button or link) |
| `afterLink` | After the link | no | up to 40 characters |
| `more` | Link under the paragraph | no | button words up to 40 characters, a link, and optionally its look (button or link) |
| `cta` | Button. A button under the paragraph; the address @booking means your booking link. | no | button words up to 60 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "A heading for one idea",
  "width": "intro",
  "body": "One paragraph that says it plainly."
}
```

## Text section, several paragraphs (`text-stack`)

A heading and a stack of paragraphs, each of which may end with a link, and a fading line above if wanted.

**Where it can go:** anywhere, up to 6 times. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading, then the paragraphs one under the other with a gap between.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `divider` | Fading line above the heading | no | yes or no |
| `width` | Line length of the paragraphs | yes | one of "intro", "measure" |
| `paragraphs` | Paragraphs | yes | 1 to 10 items |
| `paragraphs[].text` | Paragraph | yes | up to 800 characters |
| `paragraphs[].link` | Link at the end of the paragraph | no | button words up to 100 characters, a link, and optionally its look (button or link) |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "A heading for a short story",
  "width": "measure",
  "paragraphs": [
    {
      "text": "The first paragraph."
    },
    {
      "text": "The second paragraph, with a link at its end. ",
      "link": {
        "label": "Get in touch",
        "href": "/contact"
      }
    }
  ]
}
```

## Dotted list section (`dot-section`)

A heading, an optional sentence, a list with green dots and, if wanted, one client quote; a fading line above if wanted.

**Where it can go:** anywhere, up to 4 times. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading, the sentence, the dotted list and the quote.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `divider` | Fading line above the heading | no | yes or no |
| `intro` | Sentence above the list. The step names fill in by themselves. | no | up to 300 characters |
| `items` | List items | yes | 1 to 12 items |
| `items[].text` | Words | yes | up to 700 characters |
| `photoSlot` | Photo beside the list. A short code Huston Logic sets to choose the photo. It sits beside the list on a wide screen and above it on a phone. | no | up to 60 characters |
| `quote` | Client quote under the list. The first approved testimonial placed on that page. | no | one of "home", "past-work", "services", "about" |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "What working with me is like",
  "intro": "Every project runs the same three steps. In practice:",
  "items": [
    {
      "text": "**I listen first.** Before I suggest anything, I make sure I understand."
    }
  ]
}
```

## About, the short version (`about-intro`)

A photo of the people behind the business beside a heading and a paragraph: a wide photo, or one person's round photo in the logo's ring.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A wide photo on the left, the words on the right; the photo above the words on a phone.
- `ring`: One person's round photo inside the logo's ring on the left, the words on the right; the photo above the words on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `photo` | Photo. A wide photo, cropped to 3:2. In the ring design, a square photo of one person, shown round. | yes | a picture under /images/ with real alt text, shape 3:2 |
| `heading` | Heading | yes | up to 60 characters |
| `body` | Paragraph | yes | up to 500 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "photo": {
    "src": "/images/examples/window-light.jpg",
    "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
  },
  "heading": "The short version",
  "body": "Who I am and what I do, in two sentences."
}
```

## Text beside a drawing (`art-section`)

A heading and a paragraph with one of the site's line drawings beside it (under it on a phone), drawn once as it comes into view.

**Where it can go:** anywhere, up to 2 times. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Text on the left, the drawing on the right; the drawing sits small under the text on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 90 characters |
| `body` | Paragraph | yes | up to 500 characters |
| `art` | Drawing | yes | one of "twenty-minutes", "site-frames" |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4): the drawing is drawn once in view.

**Example:**

```json
{
  "heading": "A heading",
  "body": "A paragraph that goes with the drawing.",
  "art": "site-frames"
}
```

## The three steps in full (`process-steps`)

The Scope, Shape and Ship steps down a white track with the rust dot resting at the bottom, each with a Website and a System column, and a line of proof under them.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A vertical track with a station per step and two columns beside it.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `steps` | Steps, in order | yes | 3 to 3 items |
| `steps[].key` | Which step | yes | one of "scope", "shape", "ship" |
| `steps[].website` | The Website column | yes | a group of fields |
| `steps[].website.paragraph` | What happens | yes | up to 700 characters |
| `steps[].website.youGet` | What you get | no | up to 300 characters |
| `steps[].system` | The System column | yes | a group of fields |
| `steps[].system.paragraph` | What happens | yes | up to 700 characters |
| `steps[].system.youGet` | What you get | no | up to 300 characters |
| `labels` | Column labels | yes | a group of fields |
| `labels.website` | Website column | yes | up to 30 characters |
| `labels.system` | System column | yes | up to 30 characters |
| `labels.youGet` | Label before what you get | yes | up to 30 characters |
| `proof` | Line under the steps | yes | a group of fields |
| `proof.text` | Sentence | yes | up to 200 characters |
| `proof.note` | Italic note after it | yes | up to 60 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); the steps are static.

**Example:**

```json
{
  "steps": [
    {
      "key": "scope",
      "website": {
        "paragraph": "What happens to a website in this step.",
        "youGet": "a plan."
      },
      "system": {
        "paragraph": "What happens to a system in this step."
      }
    },
    {
      "key": "shape",
      "website": {
        "paragraph": "What happens to a website in this step."
      },
      "system": {
        "paragraph": "What happens to a system in this step."
      }
    },
    {
      "key": "ship",
      "website": {
        "paragraph": "What happens to a website in this step."
      },
      "system": {
        "paragraph": "What happens to a system in this step."
      }
    }
  ],
  "labels": {
    "website": "Website",
    "system": "System",
    "youGet": "You get:"
  },
  "proof": {
    "text": "A sentence that backs the steps up.",
    "note": "(A note.)"
  }
}
```

## Numbered list section (`step-list-section`)

A heading and a numbered list, each item starting with a bold lead-in.

**Where it can go:** anywhere, up to 2 times. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A decimal list with bold numerals.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `steps` | Items | yes | 1 to 8 items |
| `steps[].lead` | Bold lead-in | yes | up to 80 characters |
| `steps[].rest` | Rest of the item | yes | up to 200 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "What I set up",
  "steps": [
    {
      "lead": "A design call.",
      "rest": "We set your stages and your rules."
    }
  ]
}
```

## What the system does (`systems-demo`)

A heading and a paragraph, the things an owner says with what the system does, and the app's phone screens.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading and paragraph, the talk pairs, then the four phone screens.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `body` | Paragraph | yes | up to 400 characters |
| `pairs` | What is said, and what happens | yes | 1 to 5 items |
| `pairs[].said` | What the owner says | yes | up to 140 characters |
| `pairs[].result` | What the system does | yes | up to 140 characters |
| `screens` | Phone screens | yes | 1 to 4 items |
| `screens[].image` | Screen. A phone screenshot, shown at its own shape, never cropped. | yes | a picture under /images/ with real alt text, shape 4:5 |
| `screens[].label` | Name | yes | up to 30 characters |
| `screensLabel` | Name of the swipe row, for screen readers | yes | up to 60 characters |
| `sideBySide` | Screens beside the words on wide screens | no | yes or no |
| `screensNote` | Line under the screens | yes | up to 30 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4): the talk pairs play once in view.

**Example:**

```json
{
  "heading": "What it does",
  "body": "One sentence about what the system does for the owner.",
  "pairs": [
    {
      "said": "“Something the owner says.”",
      "result": "What the system does."
    }
  ],
  "screens": [
    {
      "image": {
        "src": "/images/examples/vase-and-pears.jpg",
        "alt": "Abstract still life: a pale vase and two pears in soft window light"
      },
      "label": "Today"
    }
  ],
  "screensLabel": "A name for the system's app screens",
  "screensNote": "Demo data"
}
```

## Links to this page's sections (`section-nav`)

A row of links to the sections further down the page, with the current one underlined as the visitor scrolls. It can stay stuck under the header.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Needs JavaScript:** It marks the section in view with an IntersectionObserver.

**Buttons of its own:** none. It is a row of links to the page's sections.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A single row of links; it scrolls sideways on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `label` | Name of these links, for screen readers | yes | up to 40 characters |
| `sticky` | Stays under the header while scrolling | no | yes or no |
| `roomBelow` | Space below the links. Adds breathing room before the next section, for a section that starts right under the links. | no | yes or no |
| `items` | Links | yes | 2 to 6 items |
| `items[].label` | Link text | yes | up to 30 characters |
| `items[].href` | Section address. A # and the short name of a part further down this page, such as #websites. | yes | up to 40 characters |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); native scrolling is never touched.

**Example:**

```json
{
  "label": "On this page",
  "items": [
    {
      "label": "First",
      "href": "#first"
    },
    {
      "label": "Second",
      "href": "#second"
    }
  ]
}
```

## How to read this page (`reading-guide`)

A white panel under the page hero with a title and a short list of what each kind of work on the page means.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. It is a short note on how to read the page.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A bordered white panel at a readable width.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Panel title | yes | up to 60 characters |
| `items` | Items | yes | 1 to 5 items |
| `items[].text` | Words | yes | up to 300 characters |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this panel has none.

**Example:**

```json
{
  "title": "How to read this page",
  "items": [
    {
      "text": "**First kind of work:** what it means."
    }
  ]
}
```

## The website offer (`services-websites`)

The website offer in full: a heading and paragraphs beside a line drawing, what is included, the details (after launch, price), a button and an optional text link under it.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. It has its own buttons; another would compete with them.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Text beside a drawing of site frames, then the included list, details and button.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `paragraphs` | Paragraphs beside the drawing | yes | 1 to 3 items |
| `paragraphs[].text` | Paragraph | yes | up to 500 characters |
| `includesHeading` | Heading above the list | yes | up to 60 characters |
| `includes` | What is included | yes | 1 to 8 items |
| `includes[].text` | Words | yes | up to 200 characters |
| `details` | Details under the list | yes | 1 to 4 items |
| `details[].text` | Paragraph | yes | up to 600 characters |
| `cta` | Button | yes | a group of fields |
| `cta.label` | Button words | yes | up to 40 characters |
| `cta.href` | Address. Written as /contact?topic=website, so the contact form knows what it is about. | yes | up to 80 characters |
| `samples` | Link under the button. Optional: a text link under the button, such as the sample sites. | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4): the drawing is drawn once in view.

**Example:**

```json
{
  "heading": "Accelerated Websites",
  "paragraphs": [
    {
      "text": "What the offer is, in one paragraph."
    }
  ],
  "includesHeading": "What's included",
  "includes": [
    {
      "text": "A custom design"
    }
  ],
  "details": [
    {
      "text": "**Price:** fixed, and agreed in writing before I start."
    }
  ],
  "cta": {
    "label": "Start a website →",
    "href": "/contact?topic=website"
  },
  "samples": {
    "label": "See sample sites →",
    "href": "/demos"
  }
}
```

## Service list (`service-list`)

A heading and a list of services, each with a small heading and a paragraph and a fading line between them, then a closing sentence.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The services one under the other, then the closing sentence.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `divider` | Fading line above the heading | no | yes or no |
| `items` | Services | yes | 1 to 5 items |
| `items[].title` | Small heading | yes | up to 60 characters |
| `items[].paragraph` | Paragraph | yes | up to 400 characters |
| `closing` | Closing sentence | yes | up to 300 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "After launch",
  "items": [
    {
      "title": "Site Care",
      "paragraph": "What it covers, in a sentence."
    }
  ],
  "closing": "A closing sentence."
}
```

## What every project includes (`service-groups`)

A heading and three columns, one per step of the framework, each with a dotted list, and one client quote under them.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Three columns side by side from a tablet up, stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `divider` | Fading line above the heading | no | yes or no |
| `groups` | Columns | yes | 1 to 3 items |
| `groups[].label` | Column heading. The step names fill in by themselves. | yes | up to 40 characters |
| `groups[].items` | Items | yes | 1 to 4 items |
| `groups[].items[].text` | Item | yes | up to 200 characters |
| `quote` | Client quote under the columns. The first approved testimonial placed on that page. | no | one of "home", "past-work", "services", "about" |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "What every project includes",
  "groups": [
    {
      "label": "{scope}",
      "items": [
        {
          "text": "A written plan"
        }
      ]
    }
  ]
}
```

## Questions people ask (`faq-list`)

A heading and questions that open to show their answers, with a fading line between them. Works without JavaScript and by keyboard.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A green ring beside each question that gains the logo's rust dot when opened.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `divider` | Fading line above the heading | no | yes or no |
| `items` | Questions | yes | 1 to 15 items |
| `items[].question` | Question | yes | up to 120 characters |
| `items[].answer` | Answer | yes | up to 600 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); the answers open instantly.

**Example:**

```json
{
  "heading": "Questions people ask",
  "items": [
    {
      "question": "Who does the work?",
      "answer": "I do, from the first call to the handoff."
    }
  ]
}
```

## Custom systems case studies (`case-studies`)

A heading and the systems case studies in full (screenshots, what happened in each phase, what I built, the client's quote, the results), then a short project, with the survey scores under it.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A fading line, the heading, each case study with a fading line between, then the short project and the score chips.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Section heading | yes | up to 60 characters |
| `phasesHeading` | Heading over the three steps. The step names fill in by themselves. | yes | up to 60 characters |
| `studies` | Case studies | yes | 1 to 4 items |
| `studies[].id` | Which project | yes | one of "hideout-fitness", "irvine-family-counseling" |
| `studies[].heading` | Title | yes | up to 120 characters |
| `studies[].client` | Client name | yes | up to 60 characters |
| `studies[].meta` | Tags under the client name | yes | 1 to 5 items |
| `studies[].meta[].text` | Tag | yes | up to 60 characters |
| `studies[].testimonialId` | Which client quote | yes | up to 40 characters |
| `studies[].quoteHeading` | Heading above the quote | yes | up to 40 characters |
| `studies[].screenshots` | Screenshots | yes | 1 to 2 items |
| `studies[].screenshots[].image` | Screenshot. Shown at its own shape, never cropped. | yes | a picture under /images/ with real alt text, shape 16:9 |
| `studies[].phases` | What happened in each phase | yes | a group of fields |
| `studies[].phases.scope` | Scoped | yes | up to 400 characters |
| `studies[].phases.shape` | Shaped | yes | up to 400 characters |
| `studies[].phases.ship` | Shipped | yes | up to 400 characters |
| `studies[].challenge` | The challenge | yes | up to 700 characters |
| `studies[].builtHeading` | Heading above what was built | yes | up to 40 characters |
| `studies[].built` | What I built | yes | 1 to 8 items |
| `studies[].built[].text` | Item | yes | up to 500 characters |
| `studies[].resultsLabel` | Heading above the results | yes | up to 80 characters |
| `studies[].results` | Results | yes | 1 to 6 items |
| `studies[].results[].text` | Result | yes | up to 300 characters |
| `small` | The short project under the case studies | yes | a group of fields |
| `small.id` | Short name in the page address | yes | up to 40 characters |
| `small.heading` | Title | yes | up to 80 characters |
| `small.tag` | Tag | yes | up to 60 characters |
| `small.description` | Description | yes | up to 300 characters |
| `stats` | Survey scores | yes | 1 to 5 items |
| `stats[].value` | Figure | yes | up to 20 characters |
| `stats[].label` | What it measures | yes | up to 80 characters |
| `footnote` | Small print under the scores | yes | up to 240 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4): the phase strip and the score chips play once in view.

**Example:**

```json
{
  "heading": "Custom systems",
  "phasesHeading": "{steps} at a glance",
  "studies": [
    {
      "id": "hideout-fitness",
      "heading": "A short title for the project",
      "client": "A client",
      "meta": [
        {
          "text": "Personal training"
        }
      ],
      "testimonialId": "t1-hideout",
      "quoteHeading": "In his words",
      "screenshots": [
        {
          "image": {
            "src": "/images/examples/vase-and-pears.jpg",
            "alt": "Abstract still life: a pale vase and two pears in soft window light"
          }
        }
      ],
      "phases": {
        "scope": "What the owner needed.",
        "shape": "What I built.",
        "ship": "How it was handed over."
      },
      "challenge": "The problem, in a few sentences.",
      "builtHeading": "What I built",
      "built": [
        {
          "text": "One thing I built."
        }
      ],
      "resultsLabel": "Results (client-reported)",
      "results": [
        {
          "text": "One result."
        }
      ]
    }
  ],
  "small": {
    "id": "another-project",
    "heading": "Another project",
    "tag": "Therapy practice",
    "description": "A sentence about it."
  },
  "stats": [
    {
      "value": "3 of 3",
      "label": "met the goals set at kickoff"
    }
  ],
  "footnote": "From client wrap-up surveys. A small sample, I know."
}
```

## Agency experience (`agency-snapshots`)

A heading and a sentence, a list of short snapshots of earlier work with a fading line between them, and small print.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A fading line, the heading, the snapshots one under the other, and the small print.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 100 characters |
| `intro` | Sentence under the heading | yes | up to 400 characters |
| `snapshots` | Snapshots | yes | 1 to 12 items |
| `snapshots[].text` | Words | yes | up to 500 characters |
| `footnote` | Small print | yes | up to 400 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "Before Huston Logic",
  "intro": "A sentence about the earlier work. A few snapshots:",
  "snapshots": [
    {
      "text": "**A client type:** what I did."
    }
  ],
  "footnote": "A line of small print."
}
```

## The list of sample sites (`demos-index`)

A heading and, for each sample site (docs/demos.md): its name, the trade it is made up for, a sentence, a link to see the site and a link to try editing it.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. Each sample has its own two links.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): One large framed screenshot per sample, alternating sides on a wide screen.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `items` | Samples | yes | 1 to 8 items |
| `items[].name` | Name | yes | up to 60 characters |
| `items[].trade` | What it is, in a few words | yes | up to 60 characters |
| `items[].blurb` | One sentence | yes | up to 200 characters |
| `items[].see` | See the site | yes | button words up to 30 characters, a link, and optionally its look (button or link) |
| `items[].edit` | Try editing it | yes | button words up to 30 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "The sample sites",
  "items": [
    {
      "name": "Example Business",
      "trade": "A made-up trade",
      "blurb": "One sentence about the sample.",
      "see": {
        "label": "See the site",
        "href": "/demos/therapy"
      },
      "edit": {
        "label": "Try editing it",
        "href": "/demos/therapy?try-it"
      }
    }
  ]
}
```

## Sample-site ribbon (`demo-ribbon`)

The slim band at the very top of a sample site. It says the site is a sample by Huston Logic and that the business is made up, and links to the samples page and, where the demo is on, to editing this page. The name comes from the sample site's own details (src/content/demos/). Every sample site opens with it.

**Where it can go:** first on the page, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): One line on a dark band, wrapping on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks; the ribbon is a notice, not a section.

**Example:**

```json
{}
```

## Sample form (`demo-form`)

A short form that sends nothing. The browser checks the answers, then the section shows the success words and a line that says it was a demo form. There is no place for free-text stories unless a field asks for one.

**Where it can go:** anywhere, up to 2 times. This is one of this site's own blocks.

**Needs JavaScript:** Checking the answers and showing the success state need JavaScript. Without it the form cannot be submitted, which is the same as a real form that sends nothing.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The heading and the form in one narrow column, in the sample site's own colors.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 80 characters |
| `intro` | Words under the heading | no | up to 240 characters |
| `fields` | Form fields | yes | 1 to 8 items |
| `fields[].label` | Label | yes | up to 60 characters |
| `fields[].type` | Kind of answer | yes | one of "name", "text", "email", "tel", "long", "yesno" |
| `fields[].required` | The visitor must answer | no | yes or no |
| `fields[].help` | Help line under the label | no | up to 120 characters |
| `submitLabel` | Button | yes | up to 40 characters |
| `successTitle` | Success heading | yes | up to 90 characters |
| `successBody` | Success words | yes | up to 240 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks; the form answers a tap.

**Example:**

```json
{
  "heading": "Ask for a call back",
  "intro": "This form is a demo.",
  "fields": [
    {
      "label": "First name",
      "type": "name",
      "required": true
    },
    {
      "label": "Phone or email",
      "type": "text",
      "required": true
    }
  ],
  "submitLabel": "Send",
  "successTitle": "Thank you. I'll be in touch.",
  "successBody": "You'll hear back within one business day."
}
```

## Couples therapy header (`therapy-header`)

The sample therapist's header: the practice name, the full license line and one link to the call. There is no menu; the page is one letter.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The name in a soft serif on the left, the call link on the right, a thin clay rule under both.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `license` | Therapist and license line | yes | up to 120 characters |
| `action` | Call button | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "license": "Sample Therapist, Licensed Marriage and Family Therapist, LMFT 000000 (sample)",
  "action": {
    "label": "Book a free 15-minute call",
    "href": "/demos/therapy#call"
  }
}
```

## Couples therapy opening (`therapy-hero`)

The sample therapist's opening: one oversized headline, one sentence under it, the one action with its note, and a wide photo slot of an armchair beside a window (a designed placeholder until a photo is set).

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Headline across the page in a soft serif, the action in clay, a photo slot below.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Headline | yes | up to 90 characters |
| `intro` | Words under the headline | yes | up to 160 characters |
| `action` | Main button | no | button words up to 40 characters, a link, and optionally its look (button or link) |
| `note` | Words under the button | yes | up to 120 characters |
| `image` | Photo of a chair by a window | no | a picture under /images/ with real alt text, shape 3:2; an uploaded one also gets a copy for phones |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "title": "The same argument, for the fourth time this month.",
  "intro": "Couples therapy for two people who are tired of going in circles.",
  "action": {
    "label": "Book a free 15-minute call",
    "href": "/demos/therapy#call"
  },
  "note": "Either of you can book. You don't both need to be on the call."
}
```

## Couples therapy moments (`therapy-moments`)

A heading and four or five short moments couples will recognize, set as lines between thin rules, with one closing line. They are moments, not diagnoses.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Moments in italic serif between thin clay rules, in the reading column.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `items` | Moments | yes | 3 to 6 items |
| `items[].text` | Moment | yes | up to 140 characters |
| `closing` | Closing line | yes | up to 200 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Sound familiar?",
  "items": [
    {
      "text": "It starts with the dishwasher."
    },
    {
      "text": "It ends with one of you leaving the room."
    },
    {
      "text": "Nobody wins."
    }
  ],
  "closing": "You have had this fight enough times to know all the lines."
}
```

## Couples therapy letter (`therapy-letter`)

A heading and a few short paragraphs addressed to one person, set like a letter on an oat band, with a photo slot of a plant on a sunlit sill beside it. Used for the partner who was sent the link.

**Where it can go:** anywhere, up to 2 times. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): On an oat band: the letter in the reading column, the photo beside it (below it on a phone).

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 80 characters |
| `paragraphs` | Paragraphs | yes | 1 to 5 items |
| `paragraphs[].text` | Paragraph | yes | up to 420 characters |
| `image` | Photo beside the letter | no | a picture under /images/ with real alt text, shape 4:5 |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "If you're the one who got sent this link",
  "paragraphs": [
    {
      "text": "Somebody who cares about you sent this page. Reading it with your arms crossed is fair."
    }
  ]
}
```

## Couples therapy steps (`therapy-steps`)

How it works as three steps in order, each with its length in oversized serif figures, a title and a few sentences, with a photo slot of two cups below.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Steps stacked between thin rules; the length leads each one.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `steps` | Steps | yes | 2 to 4 items |
| `steps[].length` | Length. Such as 15 min. | yes | up to 16 characters |
| `steps[].title` | Title | yes | up to 60 characters |
| `steps[].text` | Words | yes | up to 360 characters |
| `image` | Photo of cups | no | a picture under /images/ with real alt text, shape 3:2 |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "How it works",
  "steps": [
    {
      "length": "15 min",
      "title": "A free call",
      "text": "We talk on the phone and you ask what you want to ask."
    },
    {
      "length": "75 min",
      "title": "The first session",
      "text": "Both of you come and we start with what each of you wants to change."
    }
  ]
}
```

## Couples therapy about (`therapy-about`)

A short first-person introduction by the therapist beside a designed initials block (never a face), with the license line under it.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The initials on a sand panel beside the words; they stack on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `initials` | Initials | yes | up to 3 characters |
| `paragraphs` | Paragraphs | yes | 1 to 4 items |
| `paragraphs[].text` | Paragraph | yes | up to 460 characters |
| `credential` | License line | yes | up to 120 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Hi, I'm a sample therapist.",
  "initials": "ST",
  "paragraphs": [
    {
      "text": "I work with couples only."
    }
  ],
  "credential": "Licensed Marriage and Family Therapist, LMFT 000000 (sample)"
}
```

## Couples therapy fees (`therapy-fees`)

What sessions cost, as a few oversized prices with their labels, followed by plain paragraphs: out of network, the superbill and the Good Faith Estimate notice.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Amounts in oversized serif beside their labels, between thin rules.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `rows` | Fees | yes | 1 to 4 items |
| `rows[].price` | Price. Such as $340. | yes | up to 12 characters |
| `rows[].label` | What it is for | yes | up to 60 characters |
| `rows[].detail` | Details | yes | up to 80 characters |
| `paragraphs` | Paragraphs | yes | 1 to 5 items |
| `paragraphs[].text` | Paragraph | yes | up to 420 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "What it costs",
  "rows": [
    {
      "price": "$100",
      "label": "A sample session",
      "detail": "50 minutes"
    }
  ],
  "paragraphs": [
    {
      "text": "These numbers are made up."
    }
  ]
}
```

## Couples therapy questions (`therapy-questions`)

A heading and a handful of questions that open to show their answers. Works without JavaScript and by keyboard.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Questions in serif between thin rules, each opening with a plus that turns to a minus.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `items` | Questions | yes | 1 to 8 items |
| `items[].question` | Question | yes | up to 120 characters |
| `items[].answer` | Answer | yes | up to 500 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks; an answer opens when it is tapped.

**Example:**

```json
{
  "heading": "Questions",
  "items": [
    {
      "question": "Do we both have to come?",
      "answer": "For the sessions, yes."
    }
  ]
}
```

## Couples therapy contact (`therapy-contact`)

The one place to book: a wide photo slot of a quiet path, a heading, a tap-to-call number and the office hours (both from its business details), a short form that sends nothing (no free-text box) and, beside it, what happens next in a few steps.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#call` (links can point to it; it cannot be changed).

**Needs JavaScript:** The form checks answers and shows its success state with JavaScript. The phone link works without it.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The call and the form on the left, what happens next on the right; they stack on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 160 characters |
| `hoursHeading` | Words above the office hours | yes | up to 40 characters |
| `formHeading` | Form heading | yes | up to 60 characters |
| `fields` | Form fields | yes | 1 to 8 items |
| `fields[].label` | Label | yes | up to 60 characters |
| `fields[].type` | Kind of answer | yes | one of "name", "text", "email", "tel", "long", "yesno" |
| `fields[].required` | The visitor must answer | no | yes or no |
| `fields[].help` | Help line under the label | no | up to 120 characters |
| `submitLabel` | Button | yes | up to 40 characters |
| `successTitle` | Success heading | yes | up to 90 characters |
| `successBody` | Success words | yes | up to 240 characters |
| `image` | Photo of a path through trees | no | a picture under /images/ with real alt text, shape 16:9 |
| `nextHeading` | Heading for the next steps | yes | up to 40 characters |
| `next` | What happens next | yes | 2 to 5 items |
| `next[].text` | Step | yes | up to 240 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Book a free 15-minute call",
  "intro": "Either of you can book.",
  "hoursHeading": "Office hours",
  "formHeading": "Or ask me to call you",
  "fields": [
    {
      "label": "First name",
      "type": "name",
      "required": true
    },
    {
      "label": "Phone or email",
      "type": "text",
      "required": true
    }
  ],
  "submitLabel": "Ask for a call",
  "successTitle": "Got it. I'll call you.",
  "successBody": "Within one business day.",
  "nextHeading": "What happens next",
  "next": [
    {
      "text": "I call you."
    },
    {
      "text": "We talk for fifteen minutes."
    }
  ]
}
```

## Couples therapy footer (`therapy-footer`)

The sample therapist's footer: the practice name, city and phone number (from its business details), the license line and the emergency notice.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Espresso band with cream words; the emergency notice sits last and is as large as the body.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `license` | Therapist and license line | yes | up to 120 characters |
| `emergency` | Emergency notice | yes | up to 240 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "license": "Sample Therapist, Licensed Marriage and Family Therapist, LMFT 000000 (sample)",
  "emergency": "This site isn't monitored for emergencies. If you're in crisis, call or text 988, or call 911."
}
```

## Strength studio header (`fitness-header`)

The sample studio's header: the name set in heavy type, the city and one link to the free first session. There is no menu; the page is one long sheet.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Name in heavy type on charcoal with a hot orange bar, the booking link on the right.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `place` | Words under the name | yes | up to 60 characters |
| `action` | Booking button | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "place": "Small-group strength, Costa Mesa",
  "action": {
    "label": "Book a free first session",
    "href": "/demos/fitness#first-session"
  }
}
```

## Strength studio opening and schedule (`fitness-hero`)

The sample studio's opening: a full-width photo of the barbell with the headline over it, one sentence, the one action and three big numbers.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Full-width photo, heavy headline set low over it, orange action, three big numbers in a ruled strip.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Headline | yes | up to 100 characters |
| `intro` | Words under the headline | yes | up to 200 characters |
| `action` | Main button | no | button words up to 40 characters, a link, and optionally its look (button or link) |
| `note` | Words under the button | yes | up to 120 characters |
| `image` | Photo behind the headline | no | a picture under /images/ with real alt text, shape 16:9 |
| `facts` | Big numbers | yes | 2 to 3 items |
| `facts[].number` | Number | yes | up to 6 characters |
| `facts[].label` | What it counts | yes | up to 40 characters |

**Motion:** No entrance motion. The hero lines play their own entrance in the demo stylesheet.

**Example:**

```json
{
  "title": "Strength training for people who haven't lifted since high school.",
  "intro": "Small groups, a coach on every lift.",
  "action": {
    "label": "Book a free first session",
    "href": "/demos/fitness#first-session"
  },
  "note": "No card needed.",
  "facts": [
    {
      "number": "6",
      "label": "people per class, at most"
    },
    {
      "number": "50",
      "label": "minutes"
    }
  ]
}
```

## Strength studio class board (`fitness-board`)

The week's class times as a real table (days across, times down) drawn as a whiteboard, with a color-and-shape key above it. Each class type has its own plate color and shape as well as its name; today's column is marked once the page has loaded. It scrolls sideways in a labelled region on a phone.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A charcoal-framed whiteboard with a marker tray; plate-colored class tiles; the Foundations tiles are circled in orange.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `legendLabel` | Words above the key | yes | up to 80 characters |
| `legend` | Class types. Keep this order: Foundations, Squat, Press and Hinge and Pull, Full body. | yes | 4 to 4 items |
| `legend[].text` | Name in the key | yes | up to 24 characters |
| `caption` | Words above the table | yes | up to 120 characters |
| `hint` | Hint for phones | yes | up to 60 characters |
| `timeHeader` | Heading of the time column | yes | up to 20 characters |
| `days` | Day columns | yes | 6 to 6 items |
| `days[].text` | Day | yes | up to 12 characters |
| `rows` | Time rows | yes | 1 to 8 items |
| `rows[].time` | Start time | yes | up to 12 characters |
| `rows[].cells` | Class for each day, in the order of the day columns | yes | 6 to 6 items |
| `rows[].cells[].text` | Class | yes | up to 18 characters |
| `note` | Words under the table | yes | up to 200 characters |

**Motion:** No entrance motion. The board plays its own one-time moment in the demo stylesheet.

**Example:**

```json
{
  "heading": "This week's classes",
  "legendLabel": "Each class type has its own color and shape.",
  "legend": [
    {
      "text": "Foundations"
    },
    {
      "text": "Squat"
    },
    {
      "text": "Press, Hinge, Pull"
    },
    {
      "text": "Full body"
    }
  ],
  "caption": "Class times, Monday to Saturday",
  "hint": "Swipe sideways for the rest of the week",
  "timeHeader": "Time",
  "days": [
    {
      "text": "Mon"
    },
    {
      "text": "Tue"
    },
    {
      "text": "Wed"
    },
    {
      "text": "Thu"
    },
    {
      "text": "Fri"
    },
    {
      "text": "Sat"
    }
  ],
  "rows": [
    {
      "time": "6:00 am",
      "cells": [
        {
          "text": "Foundations"
        },
        {
          "text": "Squat"
        },
        {
          "text": "Press"
        },
        {
          "text": "Hinge"
        },
        {
          "text": "Pull"
        },
        {
          "text": "Full body"
        }
      ]
    }
  ],
  "note": "Sundays we are closed."
}
```

## Strength studio room photos (`fitness-room`)

Photo slots of the room, in this order: the racks, the chalk, the stacked plates (designed placeholders until photos are set), each with a short caption.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Tall photos in a hard-edged grid on a wide screen, stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `photos` | Photos | yes | 3 to 6 items |
| `photos[].image` | Photo | no | a picture under /images/ with real alt text, shape 4:5 |
| `photos[].caption` | Caption | yes | up to 80 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "The room",
  "photos": [
    {
      "caption": "Four racks."
    },
    {
      "caption": "Chalk."
    },
    {
      "caption": "Plates."
    }
  ]
}
```

## Strength studio floor photo (`fitness-dawn`)

A wide full-width photo of the empty training floor in early light, with one line set over it.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Full-width, wide crop, the line low on the left.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `image` | Photo | no | a picture under /images/ with real alt text, shape 16:9 |
| `line` | Line over the photo | yes | up to 120 characters |

**Motion:** No entrance motion. The demo stylesheet gives the line its own one-time arrival.

**Example:**

```json
{
  "line": "The floor, early. This is where you'll stand first."
}
```

## Strength studio first session (`fitness-steps`)

What a first session is, step by step: a heading, a sentence and a few numbered steps set with large numerals.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Giant numerals in orange beside each step on a charcoal band.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `steps` | Steps | yes | 2 to 6 items |
| `steps[].title` | Step name | yes | up to 50 characters |
| `steps[].body` | What happens | yes | up to 260 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Your first session",
  "intro": "About an hour.",
  "steps": [
    {
      "title": "Arrive",
      "body": "Come ten minutes early."
    },
    {
      "title": "Move",
      "body": "We start light."
    }
  ]
}
```

## Strength studio coaches (`fitness-coaches`)

The coaches as initials blocks (never faces), each with a name and one line in their own words.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Square initials blocks in orange and charcoal, with the line under each name.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `coaches` | Coaches | yes | 1 to 6 items |
| `coaches[].initials` | Initials | yes | up to 3 characters |
| `coaches[].name` | Name | yes | up to 40 characters |
| `coaches[].line` | In their words | yes | up to 200 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Coaches",
  "coaches": [
    {
      "initials": "AB",
      "name": "Sample Coach",
      "line": "I like a clean rep."
    }
  ]
}
```

## Strength studio prices (`fitness-prices`)

What it costs, in plain numbers: an intro month and two memberships, each with a price, a name and a few plain details.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Three columns of heavy numerals on cards; they stack on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `plans` | Plans | yes | 1 to 6 items |
| `plans[].name` | Plan name | yes | up to 40 characters |
| `plans[].price` | Price. Such as $99. | yes | up to 8 characters |
| `plans[].per` | Per what | yes | up to 24 characters |
| `plans[].detail` | Details | yes | up to 160 characters |
| `note` | Words under the prices | yes | up to 240 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Prices",
  "plans": [
    {
      "name": "A sample plan",
      "price": "$100",
      "per": "a month",
      "detail": "Made up."
    }
  ],
  "note": "These numbers are made up."
}
```

## Strength studio what to bring, parking and hours (`fitness-visit`)

Two plain columns: what to bring to a first session, then where to park, how to find the door and the opening hours.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A checklist with square ticks beside a plain list of directions.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `bringHeading` | Heading for what to bring | yes | up to 40 characters |
| `bring` | What to bring | yes | 2 to 7 items |
| `bring[].text` | Item | yes | up to 120 characters |
| `parkHeading` | Heading for parking | yes | up to 40 characters |
| `parking` | Parking and finding us | yes | 1 to 5 items |
| `parking[].text` | Line | yes | up to 200 characters |
| `hoursHeading` | Heading for the hours | yes | up to 40 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "bringHeading": "Bring",
  "bring": [
    {
      "text": "Water"
    },
    {
      "text": "Flat shoes"
    }
  ],
  "parkHeading": "Parking",
  "parking": [
    {
      "text": "Free lot behind the building."
    }
  ],
  "hoursHeading": "Hours"
}
```

## Strength studio questions (`fitness-questions`)

Questions a nervous first-timer asks, each opening to a short plain answer.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heavy question lines between thin rules; each opens in place.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `items` | Questions | yes | 3 to 8 items |
| `items[].question` | Question | yes | up to 100 characters |
| `items[].answer` | Answer | yes | up to 420 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Questions",
  "items": [
    {
      "question": "A sample question?",
      "answer": "A sample answer."
    },
    {
      "question": "Another sample question?",
      "answer": "Another sample answer."
    },
    {
      "question": "A third sample question?",
      "answer": "A third sample answer."
    }
  ]
}
```

## Strength studio booking (`fitness-book`)

The one place to book: a heading, a few lines, the studio phone number and email (from its business details) and a short form that sends nothing.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#first-session` (links can point to it; it cannot be changed).

**Needs JavaScript:** The form checks answers and shows its success state with JavaScript. The phone and email links work without it.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heavy heading and the contact lines on the left, the form in an off-white card on the right; they stack on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `formHeading` | Form heading | yes | up to 60 characters |
| `fields` | Form fields | yes | 1 to 8 items |
| `fields[].label` | Label | yes | up to 60 characters |
| `fields[].type` | Kind of answer | yes | one of "name", "text", "email", "tel", "long", "yesno" |
| `fields[].required` | The visitor must answer | no | yes or no |
| `fields[].help` | Help line under the label | no | up to 120 characters |
| `submitLabel` | Button | yes | up to 40 characters |
| `successTitle` | Success heading | yes | up to 90 characters |
| `successBody` | Success words | yes | up to 240 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Book a free first session",
  "intro": "Tell us when.",
  "formHeading": "Pick a time",
  "fields": [
    {
      "label": "First name",
      "type": "name",
      "required": true
    },
    {
      "label": "Phone or email",
      "type": "text",
      "required": true
    }
  ],
  "submitLabel": "Ask for a spot",
  "successTitle": "You're on the list.",
  "successBody": "We'll confirm by text."
}
```

## Strength studio footer (`fitness-footer`)

The sample studio's footer: the studio's name, city and phone number (from its business details) and one health line.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Charcoal band with the name in heavy type; the health line sits last.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `health` | Health line | yes | up to 240 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "health": "Check with your doctor before you start something new."
}
```

## Home services header (`home-services-header`)

The sample showroom's header: its name and place, the phone number as a tap-to-call link and one button to the estimate form. There is no menu; the page is one long scroll.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A round oak badge and the name on the left; the number and the button on the right, wrapping under on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `place` | Words under the name | yes | up to 60 characters |
| `action` | Button | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "place": "Showroom in Example City",
  "action": {
    "label": "Book a free in-home estimate",
    "href": "/demos/home-services#estimate"
  }
}
```

## Home services hero (`home-services-hero`)

The top of the page: the headline, a short promise, the one button and a large photo of a finished kitchen that settles into place when the page loads.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Words on the left and a large rounded photo on the right; stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Headline | yes | up to 110 characters |
| `intro` | Words under the headline | yes | up to 300 characters |
| `action` | Button | no | button words up to 40 characters, a link, and optionally its look (button or link) |
| `note` | Words by the button | yes | up to 120 characters |
| `image` | Photo of a kitchen | no | a picture under /images/ with real alt text, shape 3:2; an uploaded one also gets a copy for phones |

**Motion:** No entrance motion. A sample site plays its own load animation in CSS.

**Example:**

```json
{
  "title": "New floors, kitchens and baths, quoted in writing before we start.",
  "intro": "A local showroom with a crew of our own.",
  "action": {
    "label": "Book a free in-home estimate",
    "href": "/demos/home-services#estimate"
  },
  "note": "Free, at your home, no obligation."
}
```

## Home services cost chooser (`home-services-chooser`)

What things cost, as one chooser. Three choices (floors, kitchens, baths) sit above one large photo with its words and table of typical price ranges. Picking a choice swaps the photo and the prices in place; it works without a script and with the arrow keys. All three panels are always in the page.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Three large choices with a sliding marker, then a photo beside the words and prices; stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small heading | yes | up to 40 characters |
| `heading` | Heading | yes | up to 80 characters |
| `text` | Words under the heading | yes | up to 420 characters |
| `legend` | Question above the choices | yes | up to 80 characters |
| `panels` | Choices | yes | 3 to 3 items |
| `panels[].label` | Name of the work | yes | up to 20 characters |
| `panels[].blurb` | One line about the work | yes | up to 110 characters |
| `panels[].text` | Words about how it is priced | yes | up to 300 characters |
| `panels[].rowsHeading` | Heading over the prices | yes | up to 60 characters |
| `panels[].rows` | Prices | yes | 2 to 6 items |
| `panels[].rows[].item` | What it is | yes | up to 70 characters |
| `panels[].rows[].price` | Price | yes | up to 40 characters |
| `panels[].rows[].time` | Typical time | yes | up to 40 characters |
| `panels[].footnote` | Words under the prices | yes | up to 220 characters |
| `panels[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |
| `panels[].image` | Photo | no | a picture under /images/ with real alt text, shape 4:3 |

**Motion:** No entrance motion. A sample site plays its own CSS motion; the swap runs only when the visitor chooses.

**Example:**

```json
{
  "eyebrow": "What things cost",
  "heading": "Typical ranges first.",
  "text": "Your exact number comes in writing.",
  "legend": "What are you planning?",
  "panels": [
    {
      "label": "Floors",
      "blurb": "Wood, vinyl plank and tile.",
      "text": "Priced by the square foot, installed.",
      "rowsHeading": "Typical ranges",
      "rows": [
        {
          "item": "Vinyl plank",
          "price": "$5 to $9 per sq ft",
          "time": "2 to 3 days"
        },
        {
          "item": "Hardwood",
          "price": "$9 to $16 per sq ft",
          "time": "3 to 5 days"
        }
      ],
      "footnote": "Your written quote has your exact numbers.",
      "action": {
        "label": "Get a floor quote",
        "href": "/demos/home-services#estimate"
      }
    },
    {
      "label": "Kitchens",
      "blurb": "New cabinets and counters.",
      "text": "Priced by the job.",
      "rowsHeading": "Typical ranges",
      "rows": [
        {
          "item": "Refresh",
          "price": "$15,000 to $35,000",
          "time": "2 to 4 weeks"
        },
        {
          "item": "Full remodel",
          "price": "$90,000 to $150,000",
          "time": "10 to 16 weeks"
        }
      ],
      "footnote": "Permits are on your quote.",
      "action": {
        "label": "Get a kitchen quote",
        "href": "/demos/home-services#estimate"
      }
    },
    {
      "label": "Baths",
      "blurb": "Showers, tubs and vanities.",
      "text": "Priced by the job too.",
      "rowsHeading": "Typical ranges",
      "rows": [
        {
          "item": "Tub to shower",
          "price": "$8,000 to $16,000",
          "time": "1 to 2 weeks"
        },
        {
          "item": "Primary bath",
          "price": "$30,000 to $60,000",
          "time": "4 to 8 weeks"
        }
      ],
      "footnote": "We write up any hidden damage first.",
      "action": {
        "label": "Get a bath quote",
        "href": "/demos/home-services#estimate"
      }
    }
  ]
}
```

## Home services detail mosaic (`home-services-gallery`)

A close-up mosaic of photographed details, four to start (hardware, tile, a floor, a vanity), each with a short caption tag, in an uneven grid of different sizes.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): One tall photo, two small ones and a wide one in a grid; two by two on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 80 characters |
| `items` | Photos | yes | 4 to 6 items |
| `items[].caption` | Caption | yes | up to 50 characters |
| `items[].image` | Photo | no | a picture under /images/ with real alt text, shape 1:1 |

**Motion:** No entrance motion. A sample site plays its own CSS motion.

**Example:**

```json
{
  "heading": "A closer look",
  "items": [
    {
      "caption": "Brass pulls"
    },
    {
      "caption": "Herringbone tile"
    },
    {
      "caption": "Sanded oak"
    },
    {
      "caption": "A round mirror"
    }
  ]
}
```

## Home services job steps (`home-services-steps`)

How a job goes, in order, from the estimate to the final walkthrough: numbered steps joined by a line, each with a title, a few words and who is there.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Round numbered markers on a vertical line, each step in a rounded card.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small heading | yes | up to 40 characters |
| `heading` | Heading | yes | up to 80 characters |
| `steps` | Steps | yes | 3 to 7 items |
| `steps[].title` | Title | yes | up to 50 characters |
| `steps[].who` | Who shows up | yes | up to 60 characters |
| `steps[].text` | Words | yes | up to 320 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "eyebrow": "How a job goes",
  "heading": "From the first visit to the last walkthrough",
  "steps": [
    {
      "title": "Estimate at your home",
      "who": "Our estimator",
      "text": "We measure and listen."
    },
    {
      "title": "Written quote",
      "who": "Our office",
      "text": "You get every number on paper."
    },
    {
      "title": "Walkthrough",
      "who": "Your project lead",
      "text": "We go through the finished work together."
    }
  ]
}
```

## Home services showroom (`home-services-showroom`)

The showroom: a wide photo of the sample board, the place and the weekly hours as a clear list, and a short line about what to bring.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A wide photo on top; the words and the hours side by side below, stacking on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small heading | yes | up to 40 characters |
| `heading` | Heading | yes | up to 80 characters |
| `text` | Words | yes | up to 400 characters |
| `place` | Where the showroom is | yes | up to 80 characters |
| `hoursHeading` | Heading over the hours | yes | up to 40 characters |
| `note` | Words under the hours | yes | up to 200 characters |
| `image` | Photo of the sample board | no | a picture under /images/ with real alt text, shape 16:9 |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "eyebrow": "The showroom",
  "heading": "Come and touch the samples",
  "text": "Walk the floor and bring a photo of your room.",
  "place": "In Example City, California",
  "hoursHeading": "Showroom hours",
  "note": "Estimates happen at your home, not here."
}
```

## Home services license band (`home-services-trust`)

A slim band that states the license and insurance line in full, with one plain sentence about what it means for the homeowner.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A slate green rounded band with the line in large type and the words beside it.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `line` | License and insurance | yes | up to 90 characters |
| `text` | Words | yes | up to 260 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "line": "Licensed and insured, CSLB 000000 (sample)",
  "text": "Ask to see the license and the insurance certificate at your estimate."
}
```

## Home services warranty (`home-services-warranty`)

The warranty in plain words: a heading, a few short paragraphs and a row of three plain facts, each a short figure with a label.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Words on the left, three stacked fact cards on the right; stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `eyebrow` | Small heading | yes | up to 40 characters |
| `heading` | Heading | yes | up to 80 characters |
| `paragraphs` | Paragraphs | yes | 1 to 3 items |
| `paragraphs[].text` | Paragraph | yes | up to 360 characters |
| `facts` | Facts | yes | 3 to 3 items |
| `facts[].figure` | Figure | yes | up to 20 characters |
| `facts[].label` | What it covers | yes | up to 70 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "eyebrow": "Our warranty",
  "heading": "If it's ours, we fix it",
  "paragraphs": [
    {
      "text": "We stand behind our labor."
    }
  ],
  "facts": [
    {
      "figure": "2 years",
      "label": "on our labor"
    },
    {
      "figure": "Maker's",
      "label": "terms on materials"
    },
    {
      "figure": "One call",
      "label": "to reach your project lead"
    }
  ]
}
```

## Home services questions (`home-services-faq`)

A heading and a handful of questions that open to show their answers. Works without JavaScript and by keyboard.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Each question in a rounded card with a round plus that turns to a minus when it opens.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `items` | Questions | yes | 1 to 8 items |
| `items[].question` | Question | yes | up to 120 characters |
| `items[].answer` | Answer | yes | up to 500 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks; an answer opens when it is tapped.

**Example:**

```json
{
  "heading": "Questions",
  "items": [
    {
      "question": "Is the estimate free?",
      "answer": "Yes, and it comes with no obligation."
    }
  ]
}
```

## Home services estimate form (`home-services-estimate`)

The one action: a heading, a few words and a short estimate form that sends nothing, beside the phone number and what happens after the form. The browser checks the answers; on submit the section shows the success words and a line that says it was a demo form.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A slate green rounded panel: the form in a cream card on the left, the phone and the next steps on the right.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 80 characters |
| `intro` | Words under the heading | yes | up to 300 characters |
| `fields` | Form fields | yes | 1 to 8 items |
| `fields[].label` | Label | yes | up to 60 characters |
| `fields[].type` | Kind of answer | yes | one of "name", "text", "email", "tel", "long", "yesno" |
| `fields[].required` | The visitor must answer | no | yes or no |
| `fields[].help` | Help line under the label | no | up to 120 characters |
| `submitLabel` | Button | yes | up to 40 characters |
| `successTitle` | Success heading | yes | up to 90 characters |
| `successBody` | Success words | yes | up to 240 characters |
| `nextHeading` | Heading over the next steps | yes | up to 60 characters |
| `next` | What happens next | yes | 2 to 4 items |
| `next[].text` | Words | yes | up to 200 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Book a free in-home estimate",
  "intro": "Tell us a little and we'll call to set a time.",
  "fields": [
    {
      "label": "Your name",
      "type": "name",
      "required": true
    },
    {
      "label": "Phone",
      "type": "tel",
      "required": true
    }
  ],
  "submitLabel": "Request my estimate",
  "successTitle": "Thanks. We'll call you.",
  "successBody": "Expect a call within one business day.",
  "nextHeading": "What happens next",
  "next": [
    {
      "text": "We call to pick a time."
    },
    {
      "text": "We visit, measure and listen."
    }
  ]
}
```

## Home services footer (`home-services-footer`)

The sample showroom's footer: the name, the place, the phone number, the license line and a short note.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A deep green footer with the name and the facts in two columns.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `place` | Where the showroom is | yes | up to 80 characters |
| `license` | License | yes | up to 90 characters |
| `note` | Words at the bottom | yes | up to 200 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "place": "Showroom in Example City, California",
  "license": "Licensed and insured, CSLB 000000 (sample)",
  "note": "Written quotes. No surprises."
}
```

## Civil engineering header (`engineering-header`)

The sample civil engineer's header, drawn like the title block of a drawing sheet: the firm's name and line on the left, a sheet note in the middle and the one action on the right. There is no menu; the page is one sheet.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Square cells divided by thin blue rules, details in a monospace, the action as a solid blue square button.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `line` | Words under the name | yes | up to 80 characters |
| `sheet` | Note on the sheet | yes | up to 40 characters |
| `action` | Button | no | button words up to 30 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "line": "Civil engineering for small sites",
  "sheet": "SHEET C-0 / INDEX",
  "action": {
    "label": "Request a proposal",
    "href": "/demos/engineering#proposal"
  }
}
```

## Civil engineering opening (`engineering-hero`)

The sample civil engineer's opening: one headline, one sentence, the one action and a note, beside a site plan that draws itself in line art, with its four labels as fields and a title block in the corner of the drawing that lists a few plain facts.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Headline and action on the left, the site plan on the right, the title block in the drawing's lower-right corner.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Headline | yes | up to 90 characters |
| `intro` | Words under the headline | yes | up to 200 characters |
| `action` | Button | no | button words up to 30 characters, a link, and optionally its look (button or link) |
| `note` | Words under the button | yes | up to 140 characters |
| `planTitle` | Drawing title on the plan | yes | up to 24 characters |
| `planPad` | Height note on the plan | yes | up to 24 characters |
| `planLength` | Length on the plan | yes | up to 16 characters |
| `planRevision` | Red note on the plan | yes | up to 16 characters |
| `preparedLabel` | Words over the firm's name | yes | up to 24 characters |
| `titleBlock` | Facts in the drawing's corner | yes | 1 to 5 items |
| `titleBlock[].label` | Small heading | yes | up to 24 characters |
| `titleBlock[].value` | Words | yes | up to 48 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "title": "Civil engineering for small projects.",
  "intro": "Stamped plans and a clear proposal.",
  "action": {
    "label": "Request a proposal",
    "href": "/demos/engineering#proposal"
  },
  "note": "A proposal comes back in writing.",
  "planTitle": "C-1 / GRADING",
  "planPad": "PAD EL 112.0",
  "planLength": "182.40 ft",
  "planRevision": "REV 1",
  "preparedLabel": "Prepared by",
  "titleBlock": [
    {
      "label": "Stamped by",
      "value": "PE, C 00000 (sample)"
    }
  ]
}
```

## Civil engineering photo band (`engineering-band`)

A full-width photo of a graded site between the opening and the first section, framed in thin rules with its photo-log label under it.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): One wide photo in the sheet's column, label below.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `image` | Photo of graded lots from above | no | a picture under /images/ with real alt text, shape 16:9 |
| `photoLog` | Caption under the photo | yes | up to 40 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "photoLog": "FIG. 01 / SITE"
}
```

## Civil engineering deliverables (`engineering-services`)

A real table of what the sample engineer delivers: each deliverable with a sheet code, what it covers and a typical timeline in weeks. It stays a table on a phone.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A ruled table on a pale sheet with a monospace header row and the timelines in the last column.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `sheet` | Sheet number | yes | up to 8 characters |
| `heading` | Heading | yes | up to 60 characters |
| `caption` | Words under the table | yes | up to 260 characters |
| `deliverableHead` | First column title | yes | up to 24 characters |
| `coversHead` | Second column title | yes | up to 24 characters |
| `timelineHead` | Third column title | yes | up to 24 characters |
| `rows` | Services | yes | 2 to 8 items |
| `rows[].code` | Sheet number | yes | up to 8 characters |
| `rows[].name` | Service | yes | up to 60 characters |
| `rows[].covers` | What it covers | yes | up to 160 characters |
| `rows[].timeline` | Typical timeline | yes | up to 28 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "sheet": "C-1",
  "heading": "What you get",
  "caption": "Typical timelines, in weeks.",
  "deliverableHead": "Deliverable",
  "coversHead": "What it covers",
  "timelineHead": "Typical timeline",
  "rows": [
    {
      "code": "C-1",
      "name": "Grading plan",
      "covers": "Pad, slopes and drainage.",
      "timeline": "2 to 3 weeks"
    },
    {
      "code": "C-2",
      "name": "Drainage report",
      "covers": "Flow and sizing.",
      "timeline": "1 to 2 weeks"
    }
  ]
}
```

## Civil engineering process (`engineering-process`)

How a job runs as a numbered sheet set: each step is a sheet with its number, a title, a few sentences and a typical time, with a photo of survey stakes beside them.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Sheets laid out in a grid of ruled cards, each with its number in a monospace corner tab.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `sheet` | Sheet number | yes | up to 8 characters |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `steps` | Steps | yes | 2 to 6 items |
| `steps[].code` | Sheet number | yes | up to 8 characters |
| `steps[].title` | Title | yes | up to 50 characters |
| `steps[].text` | Words | yes | up to 260 characters |
| `steps[].timing` | Typical time | yes | up to 40 characters |
| `image` | Photo of survey stakes | no | a picture under /images/ with real alt text, shape 4:3 |
| `photoLog` | Caption under the photo | yes | up to 40 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "sheet": "C-2",
  "heading": "How a job runs",
  "intro": "Five sheets, in order.",
  "photoLog": "FIG. 02 / STAKES",
  "steps": [
    {
      "code": "C-1",
      "title": "Send what you have",
      "text": "Plans, address and a goal.",
      "timing": "Typical: a day"
    },
    {
      "code": "C-2",
      "title": "Proposal",
      "text": "Scope, fee and schedule in writing.",
      "timing": "Typical: 2 to 3 business days"
    }
  ]
}
```

## Civil engineering sample projects (`engineering-projects`)

A short list of made-up sample projects as ruled rows: the size, the type, the city and one line about what was drawn, beside a photo of a drainage channel. No outcomes.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Photo on the left, the projects as ruled rows on the right, stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `sheet` | Sheet number | yes | up to 8 characters |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 160 characters |
| `image` | Photo of a drainage channel | no | a picture under /images/ with real alt text, shape 4:3 |
| `photoLog` | Caption under the photo | yes | up to 40 characters |
| `projects` | Projects | yes | 2 to 6 items |
| `projects[].type` | Type of project | yes | up to 60 characters |
| `projects[].size` | Size | yes | up to 24 characters |
| `projects[].city` | City | yes | up to 40 characters |
| `projects[].scope` | What was drawn | yes | up to 160 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "sheet": "C-3",
  "heading": "Sample projects",
  "intro": "Made up.",
  "photoLog": "FIG. 03 / DRAINAGE",
  "projects": [
    {
      "type": "Small office pad",
      "size": "0.8 acres",
      "city": "Tustin",
      "scope": "Grading and drainage."
    },
    {
      "type": "Infill homes",
      "size": "0.4 acres",
      "city": "Orange",
      "scope": "Grading and utilities."
    }
  ]
}
```

## Civil engineering engineer (`engineering-engineer`)

About the sample engineer: an initials block in place of a portrait (never a face), the name, a plainly fake license line and a few short paragraphs.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A square initials block with a title-block caption beside two or three paragraphs.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `sheet` | Sheet number | yes | up to 8 characters |
| `heading` | Heading | yes | up to 60 characters |
| `initials` | Initials in the block | yes | up to 3 characters |
| `name` | Engineer's name | yes | up to 60 characters |
| `license` | License line | yes | up to 60 characters |
| `paragraphs` | Paragraphs | yes | 1 to 4 items |
| `paragraphs[].text` | Paragraph | yes | up to 360 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "sheet": "C-4",
  "heading": "Who stamps the plans",
  "initials": "EC",
  "name": "Sample Engineer",
  "license": "PE, C 00000 (sample)",
  "paragraphs": [
    {
      "text": "One engineer, start to finish."
    }
  ]
}
```

## Civil engineering checklist (`engineering-checklist`)

A plain checklist of what to send for a proposal, with a closing note and a photo of drawings on a table. The boxes are decoration; nothing is stored.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The checklist on the left with square boxes, the photo slot on the right, stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `sheet` | Sheet number | yes | up to 8 characters |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `items` | Things to send | yes | 2 to 10 items |
| `items[].text` | Words | yes | up to 140 characters |
| `note` | Closing note | yes | up to 220 characters |
| `image` | Photo of drawings on a table | no | a picture under /images/ with real alt text, shape 4:3 |
| `photoLog` | Caption under the photo | yes | up to 40 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "sheet": "C-5",
  "heading": "What to send",
  "intro": "Whatever you have.",
  "items": [
    {
      "text": "The address"
    },
    {
      "text": "Any plans you have"
    }
  ],
  "note": "Missing something? Send the rest later.",
  "photoLog": "FIG. 04 / DESK"
}
```

## Civil engineering proposal request (`engineering-proposal`)

The one place to ask: a heading, a tap-to-call number, the office hours, a short form that sends nothing and a line on what happens next.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#proposal` (links can point to it; it cannot be changed).

**Needs JavaScript:** The form checks answers and shows its success state with JavaScript. The phone link works without it.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The form in a ruled box on the left, the call and what happens next on the right; they stack on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `sheet` | Sheet number | yes | up to 8 characters |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `hoursHeading` | Heading over the office hours | yes | up to 40 characters |
| `fields` | Form fields | yes | 1 to 8 items |
| `fields[].label` | Label | yes | up to 60 characters |
| `fields[].type` | Kind of answer | yes | one of "name", "text", "email", "tel", "long", "yesno" |
| `fields[].required` | The visitor must answer | no | yes or no |
| `fields[].help` | Help line under the label | no | up to 120 characters |
| `submitLabel` | Button | yes | up to 40 characters |
| `successTitle` | Success heading | yes | up to 90 characters |
| `successBody` | Success words | yes | up to 240 characters |
| `nextHeading` | Heading over the next steps | yes | up to 40 characters |
| `next` | What happens next | yes | 1 to 4 items |
| `next[].text` | Step | yes | up to 200 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "sheet": "C-6",
  "heading": "Request a proposal",
  "intro": "Tell me about the project.",
  "hoursHeading": "Office hours",
  "fields": [
    {
      "label": "Name",
      "type": "name",
      "required": true
    },
    {
      "label": "Email or phone",
      "type": "text",
      "required": true
    }
  ],
  "submitLabel": "Request a proposal",
  "successTitle": "Request received.",
  "successBody": "A written proposal follows.",
  "nextHeading": "What happens next",
  "next": [
    {
      "text": "I read what you sent."
    }
  ]
}
```

## Civil engineering footer (`engineering-footer`)

The sample engineer's footer: the firm and license line, the city, a phone number and email, and one line that this is a sample.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A dark ink band with the details set in a monospace, ruled like the bottom edge of a sheet.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `license` | License line | yes | up to 100 characters |
| `note` | Closing line | yes | up to 200 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "license": "Sample Engineer, PE, C 00000 (sample)",
  "note": "Sample site. No real firm."
}
```

## Print studio header (`workshops-header`)

The sample print studio's header: the business's name as a two-ink wordmark in type, the city, links to the booking and to gift certificates, and the phone number.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): White bar with the name in heavy blue type over a pink offset copy, the two links and the phone on the right.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `place` | Words under the name | yes | up to 60 characters |
| `book` | Booking button | no | button words up to 24 characters, a link, and optionally its look (button or link) |
| `gift` | Gift certificate link | no | button words up to 30 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "place": "Print workshops, Laguna Beach",
  "book": {
    "label": "Book a class",
    "href": "/demos/workshops#book-a-class"
  },
  "gift": {
    "label": "Gift certificates",
    "href": "/demos/workshops#gift-certificates"
  }
}
```

## Print studio opening (`workshops-hero`)

The sample print studio's first screen: a big pink field with the headline overprinted in blue, a paper card with a sentence, two actions and a few plain facts, and one photo set into the field like a print.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Fluorescent pink field, the headline in heavy blue type with a white offset copy that prints in two passes on load, the photo as a tilted print with a violet offset.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Headline | yes | up to 80 characters |
| `intro` | Words under the heading | yes | up to 240 characters |
| `book` | First button | no | button words up to 24 characters, a link, and optionally its look (button or link) |
| `gift` | Second button | no | button words up to 30 characters, a link, and optionally its look (button or link) |
| `facts` | Short facts | yes | 2 to 4 items |
| `facts[].text` | Fact | yes | up to 60 characters |
| `image` | Photo | no | a picture under /images/ with real alt text, shape 4:3; an uploaded one also gets a copy for phones |

**Motion:** No entrance motion. The headline plays its own two-pass print in the demo stylesheet.

**Example:**

```json
{
  "title": "Two hours, two inks, one thing you made.",
  "intro": "A small print studio.",
  "book": {
    "label": "Book a class",
    "href": "/demos/workshops#book-a-class"
  },
  "gift": {
    "label": "Buy a gift certificate",
    "href": "/demos/workshops#gift-certificates"
  },
  "facts": [
    {
      "text": "Six people in a class, at most"
    },
    {
      "text": "Everything is included"
    }
  ]
}
```

## Print studio classes (`workshops-classes`)

The four classes as tickets: a photo, the name, what you make, how long, who it suits and when it runs, with a perforation line above the price stub and a link that opens the booking with that class chosen.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Four tickets with notched sides on pink stock, each with a pink offset copy behind it and a dashed perforation above the price stub.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 40 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `lengthLabel` | Words before how long | yes | up to 16 characters |
| `levelLabel` | Words before who it suits | yes | up to 16 characters |
| `runsLabel` | Words before when it runs | yes | up to 16 characters |
| `perPerson` | Words after the price | yes | up to 20 characters |
| `bookLabel` | Button on each class | yes | up to 30 characters |
| `tickets` | Classes | yes | 2 to 6 items |
| `tickets[].name` | Name | yes | up to 40 characters |
| `tickets[].make` | Description | yes | up to 120 characters |
| `tickets[].length` | How long it runs | yes | up to 20 characters |
| `tickets[].level` | Who it is for | yes | up to 50 characters |
| `tickets[].runs` | When it runs | yes | up to 60 characters |
| `tickets[].price` | Price. For one person. The booking adds it up. | yes | up to 12 characters |
| `tickets[].image` | Photo | no | a picture under /images/ with real alt text, shape 4:3 |
| `groups` | Words about groups | yes | up to 200 characters |

**Motion:** No entrance motion. The tickets only react to a hover or a press.

**Example:**

```json
{
  "heading": "Four classes",
  "intro": "Each one ends with something you made.",
  "lengthLabel": "How long",
  "levelLabel": "Good for",
  "runsLabel": "Runs",
  "perPerson": "a person",
  "bookLabel": "Book this class",
  "tickets": [
    {
      "name": "Example class",
      "make": "Make a thing.",
      "length": "2 hours",
      "level": "Anyone",
      "runs": "Saturdays, 10:00 am",
      "price": "$60"
    },
    {
      "name": "Another class",
      "make": "Make another thing.",
      "length": "3 hours",
      "level": "Anyone",
      "runs": "Sundays, 1:30 pm",
      "price": "$70"
    }
  ],
  "groups": "Groups can book the whole studio."
}
```

## Print workshop booking (`workshops-book`)

The page's working center: the visitor picks a class, a day and a time (the next two weeks, made-up seats), a party size with the price worked out, then gives a name and email, reviews, and gets a printed confirmation ticket. A gift certificate made in the same tab can be applied at the review. Nothing is charged and nothing is sent.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#book-a-class` (links can point to it; it cannot be changed).

**Needs JavaScript:** The booking steps run in the browser with JavaScript. Without it the section lists the classes, times and the phone number.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A white sheet with a progress list, one step at a time, and a running summary: beside the steps on a computer, a bar at the bottom of the screen on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 40 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `noScript` | Words when JavaScript is off | yes | up to 200 characters |
| `classes` | Classes you can book | yes | 2 to 6 items |
| `classes[].name` | Name | yes | up to 40 characters |
| `classes[].length` | How long it runs | yes | up to 20 characters |
| `classes[].seats` | Seats in each class | yes | a whole number from 1 to 6 |
| `classes[].make` | What you make | yes | up to 120 characters |
| `classes[].sessions` | When it runs | yes | 1 to 6 items |
| `classes[].sessions[].day` | Day of the week | yes | one of "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat" |
| `classes[].sessions[].time` | Start time, written like 6:30 pm | yes | up to 10 characters |
| `words` | Words on the booking screens | yes | a group of fields |
| `words.stepClass` | Progress list: step 1 | yes | up to 20 characters |
| `words.stepWhen` | Progress list: step 2 | yes | up to 20 characters |
| `words.stepParty` | Progress list: step 3 | yes | up to 20 characters |
| `words.stepDetails` | Progress list: step 4 | yes | up to 20 characters |
| `words.stepReview` | Progress list: step 5 | yes | up to 20 characters |
| `words.railLabel` | Progress list name (read aloud) | yes | up to 30 characters |
| `words.headClass` | Step 1 heading | yes | up to 50 characters |
| `words.headWhen` | Step 2 heading | yes | up to 50 characters |
| `words.headParty` | Step 3 heading | yes | up to 50 characters |
| `words.headDetails` | Step 4 heading | yes | up to 50 characters |
| `words.headReview` | Step 5 heading | yes | up to 50 characters |
| `words.seatsPerClass` | After the seat count on a class card | yes | up to 24 characters |
| `words.perPerson` | After the price on a class card | yes | up to 20 characters |
| `words.dayLegend` | Label over the days | yes | up to 60 characters |
| `words.stripHint` | Line under the days | yes | up to 100 characters |
| `words.timesLegend` | Label over the times | yes | up to 40 characters |
| `words.timesEmpty` | Words before a day is chosen | yes | up to 60 characters |
| `words.partyHint` | Line under the people counter | yes | up to 120 characters |
| `words.fewer` | Counter button, minus (read aloud) | yes | up to 30 characters |
| `words.more` | Counter button, plus (read aloud) | yes | up to 30 characters |
| `words.personWord` | One person | yes | up to 16 characters |
| `words.peopleWord` | More than one person | yes | up to 16 characters |
| `words.nameLabel` | Name field | yes | up to 40 characters |
| `words.nameError` | Name error | yes | up to 80 characters |
| `words.emailLabel` | Email field | yes | up to 40 characters |
| `words.emailError` | Email error | yes | up to 100 characters |
| `words.noteLabel` | Note field | yes | up to 60 characters |
| `words.noteHelp` | Words under the note field | yes | up to 140 characters |
| `words.rowClass` | Review row: class | yes | up to 20 characters |
| `words.rowDay` | Review row: day | yes | up to 20 characters |
| `words.rowTime` | Review row: time | yes | up to 20 characters |
| `words.rowParty` | Review row: people | yes | up to 20 characters |
| `words.rowName` | Review row: name | yes | up to 20 characters |
| `words.rowEmail` | Review row: email | yes | up to 20 characters |
| `words.rowNote` | Review row: note | yes | up to 20 characters |
| `words.change` | Change button | yes | up to 20 characters |
| `words.codeLabel` | Gift certificate field | yes | up to 40 characters |
| `words.codeHelp` | Words under the gift certificate field | yes | up to 140 characters |
| `words.codeApply` | Apply button | yes | up to 20 characters |
| `words.codeRemove` | Remove button | yes | up to 20 characters |
| `words.codeApplied` | After an applied code | yes | up to 30 characters |
| `words.codeEmpty` | Gift code error: empty | yes | up to 100 characters |
| `words.codeUnknown` | Gift code error: not a demo code | yes | up to 220 characters |
| `words.codeUsed` | Gift code error: used up | yes | up to 120 characters |
| `words.subtotalLabel` | Total lines: subtotal | yes | up to 20 characters |
| `words.certificateLabel` | Total lines: gift certificate | yes | up to 30 characters |
| `words.totalLabel` | Total lines: total | yes | up to 20 characters |
| `words.payHeading` | Payment box heading | yes | up to 30 characters |
| `words.summaryTitle` | Summary heading | yes | up to 30 characters |
| `words.notChosen` | Summary: nothing chosen yet | yes | up to 30 characters |
| `words.back` | Back button | yes | up to 16 characters |
| `words.nextClassError` | Step 1 error: no class chosen | yes | up to 80 characters |
| `words.nextWhenError` | Step 2 error: no day and time chosen | yes | up to 100 characters |
| `words.limitReached` | People counter: no more seats | yes | up to 100 characters |
| `words.toWhen` | Step 1 button | yes | up to 40 characters |
| `words.toParty` | Step 2 button | yes | up to 40 characters |
| `words.toDetails` | Step 3 button | yes | up to 40 characters |
| `words.toReview` | Step 4 button | yes | up to 40 characters |
| `words.confirmButton` | Step 5 button | yes | up to 40 characters |
| `words.seatsLeft` | After a seat count | yes | up to 20 characters |
| `words.oneSeatLeft` | One seat left | yes | up to 20 characters |
| `words.soldOut` | Sold out | yes | up to 20 characters |
| `words.noClass` | No class that day | yes | up to 20 characters |
| `words.confirmHeading` | Confirmation heading | yes | up to 50 characters |
| `words.confirmLead` | Confirmation words | yes | up to 160 characters |
| `words.ticketNumber` | Ticket: booking number | yes | up to 30 characters |
| `words.address` | Confirmation: where to find us | yes | up to 200 characters |
| `words.another` | Confirmation button: another class | yes | up to 40 characters |
| `words.gift` | Confirmation button: gift certificate | yes | up to 40 characters |

**Motion:** No entrance motion. A step slides in by 12 px when the visitor moves on, and the confirmation ticket's pink layer settles into register once.

**Example:**

```json
{
  "heading": "Book a class",
  "intro": "Pick a class, a day and a time, then say how many of you are coming. It takes about a minute.",
  "noScript": "The booking demo needs JavaScript. The classes and their times are listed below, and you can always call the studio.",
  "classes": [
    {
      "name": "Linocut Basics",
      "length": "2.5 hours",
      "seats": 6,
      "make": "Carve a block and print an edition of ten cards.",
      "sessions": [
        {
          "day": "Sat",
          "time": "10:00 am"
        },
        {
          "day": "Sat",
          "time": "1:30 pm"
        },
        {
          "day": "Sun",
          "time": "10:00 am"
        }
      ]
    },
    {
      "name": "Letterpress Cards",
      "length": "3 hours",
      "seats": 6,
      "make": "Set type by hand and print a dozen two-color cards.",
      "sessions": [
        {
          "day": "Fri",
          "time": "6:30 pm"
        },
        {
          "day": "Sun",
          "time": "1:30 pm"
        }
      ]
    },
    {
      "name": "Screen-Print a Tote",
      "length": "2 hours",
      "seats": 6,
      "make": "Print a two-color tote bag and take it home.",
      "sessions": [
        {
          "day": "Wed",
          "time": "6:30 pm"
        },
        {
          "day": "Sat",
          "time": "1:30 pm"
        }
      ]
    },
    {
      "name": "Riso Zine Night",
      "length": "3 hours",
      "seats": 6,
      "make": "Write, lay out and print an eight-page zine on the studio's risograph.",
      "sessions": [
        {
          "day": "Thu",
          "time": "6:30 pm"
        }
      ]
    }
  ],
  "words": {
    "stepClass": "Class",
    "stepWhen": "Day and time",
    "stepParty": "People",
    "stepDetails": "Your details",
    "stepReview": "Review",
    "railLabel": "Booking steps",
    "headClass": "Which class?",
    "headWhen": "Which day and time?",
    "headParty": "How many people?",
    "headDetails": "Your details",
    "headReview": "Check it over",
    "seatsPerClass": "seats in each class",
    "perPerson": "a person",
    "dayLegend": "Day, over the next two weeks",
    "stripHint": "Days with no class are greyed out.",
    "timesLegend": "Time",
    "timesEmpty": "Pick a day to see the times.",
    "partyHint": "Everyone makes their own, so everyone gets a seat.",
    "fewer": "One fewer person",
    "more": "One more person",
    "personWord": "person",
    "peopleWord": "people",
    "nameLabel": "Your name",
    "nameError": "Please tell us your name.",
    "emailLabel": "Email",
    "emailError": "Please enter an email address, like name@example.com.",
    "noteLabel": "Anything we should know? (optional)",
    "noteHelp": "A birthday, a first date, a seat near the door.",
    "rowClass": "Class",
    "rowDay": "Day",
    "rowTime": "Time",
    "rowParty": "People",
    "rowName": "Name",
    "rowEmail": "Email",
    "rowNote": "Note",
    "change": "Change",
    "codeLabel": "Gift certificate code (optional)",
    "codeHelp": "Bought one in the section below? Type its code here.",
    "codeApply": "Apply",
    "codeRemove": "Remove",
    "codeApplied": "applied",
    "codeEmpty": "Type the code from the gift certificate first.",
    "codeUnknown": "That isn't a code this demo made. Make a gift certificate in the section below, then use its code here.",
    "codeUsed": "That certificate has been used up in this demo.",
    "subtotalLabel": "Subtotal",
    "certificateLabel": "Gift certificate",
    "totalLabel": "Total",
    "payHeading": "Payment",
    "summaryTitle": "Your booking",
    "notChosen": "Not chosen yet",
    "back": "Back",
    "nextClassError": "Choose a class first.",
    "nextWhenError": "Choose a day and a time first.",
    "limitReached": "That is every seat left at this time.",
    "toWhen": "Choose a day and time",
    "toParty": "Choose how many",
    "toDetails": "Add your details",
    "toReview": "Review your booking",
    "confirmButton": "Confirm booking",
    "seatsLeft": "seats left",
    "oneSeatLeft": "1 seat left",
    "soldOut": "Sold out",
    "noClass": "no class",
    "confirmHeading": "You're in.",
    "confirmLead": "Your seats are held. Here is your ticket.",
    "ticketNumber": "Booking number",
    "address": "On a real site the street address and parking notes would arrive with your confirmation.",
    "another": "Book another class",
    "gift": "Buy a gift certificate"
  }
}
```

## Print workshop gift certificates (`workshops-gift`)

The second working flow: an amount (three chips or another amount from $25 to $300), to, from, a message of up to 140 characters, print or email on a date, a live preview of the printed certificate in two inks, a review, and a confirmation with a demo code that works in the booking section in the same tab. Nothing is charged and nothing is sent.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#gift-certificates` (links can point to it; it cannot be changed).

**Needs JavaScript:** The certificate form runs in the browser with JavaScript. Without it the section shows its heading and the phone number.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The form on one side and the certificate preview on the other (stacked on a phone), on pink stock.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 40 characters |
| `intro` | Words under the heading | yes | up to 220 characters |
| `noScript` | Words when JavaScript is off | yes | up to 200 characters |
| `amounts` | Amount choices (the Other chip comes after them) | yes | 3 to 3 items |
| `amounts[].amount` | Dollars | yes | a whole number from 25 to 300 |
| `words` | Words on the gift certificate screens | yes | a group of fields |
| `words.headMake` | Heading over the form | yes | up to 40 characters |
| `words.amountLegend` | Amount label | yes | up to 30 characters |
| `words.otherLabel` | Other-amount chip | yes | up to 16 characters |
| `words.otherInputLabel` | Other-amount field | yes | up to 40 characters |
| `words.otherHelp` | Words under the other-amount field | yes | up to 80 characters |
| `words.amountError` | Amount error | yes | up to 100 characters |
| `words.toLabel` | To field | yes | up to 20 characters |
| `words.toError` | To error | yes | up to 60 characters |
| `words.fromLabel` | From field | yes | up to 20 characters |
| `words.fromError` | From error | yes | up to 60 characters |
| `words.messageLabel` | Message field | yes | up to 40 characters |
| `words.messageHelp` | Words under the message field | yes | up to 80 characters |
| `words.countLeft` | After the characters-left count | yes | up to 20 characters |
| `words.deliveryLegend` | Delivery label | yes | up to 60 characters |
| `words.deliveryPrint` | Delivery choice: print | yes | up to 30 characters |
| `words.deliveryEmail` | Delivery choice: email | yes | up to 30 characters |
| `words.dateLabel` | Send-on date field | yes | up to 30 characters |
| `words.dateError` | Send-on date error | yes | up to 100 characters |
| `words.recipientLabel` | Recipient email field | yes | up to 40 characters |
| `words.recipientError` | Recipient email error | yes | up to 100 characters |
| `words.previewHeading` | Heading over the preview | yes | up to 40 characters |
| `words.certTitle` | On the certificate: title | yes | up to 30 characters |
| `words.certGood` | On the certificate: what it is good for | yes | up to 80 characters |
| `words.certTo` | On the certificate: to | yes | up to 12 characters |
| `words.certFrom` | On the certificate: from | yes | up to 12 characters |
| `words.certToEmpty` | On the certificate: to, before it is filled in | yes | up to 30 characters |
| `words.certFromEmpty` | On the certificate: from, before it is filled in | yes | up to 30 characters |
| `words.certCode` | On the certificate: code | yes | up to 12 characters |
| `words.certCodePending` | On the certificate: code, before it is made | yes | up to 40 characters |
| `words.toReview` | Make-step button | yes | up to 40 characters |
| `words.headReview` | Review heading | yes | up to 40 characters |
| `words.rowAmount` | Review row: amount | yes | up to 20 characters |
| `words.rowTo` | Review row: to | yes | up to 20 characters |
| `words.rowFrom` | Review row: from | yes | up to 20 characters |
| `words.rowMessage` | Review row: message | yes | up to 20 characters |
| `words.rowDelivery` | Review row: delivery | yes | up to 20 characters |
| `words.change` | Change button | yes | up to 20 characters |
| `words.totalLabel` | Total line | yes | up to 20 characters |
| `words.payHeading` | Payment box heading | yes | up to 30 characters |
| `words.back` | Back button | yes | up to 16 characters |
| `words.confirmButton` | Review-step button | yes | up to 40 characters |
| `words.deliveryPrintSummary` | Review: delivery by print | yes | up to 40 characters |
| `words.deliveryEmailSummary` | Review: delivery by email | yes | up to 40 characters |
| `words.doneHeading` | Confirmation heading | yes | up to 50 characters |
| `words.doneLead` | Confirmation words | yes | up to 160 characters |
| `words.useIt` | Confirmation button: use it in the booking | yes | up to 40 characters |
| `words.another` | Confirmation button: another certificate | yes | up to 40 characters |
| `words.printNote` | Confirmation: how it would arrive | yes | up to 200 characters |

**Motion:** No entrance motion. The sections only move when the visitor moves between steps; the certificate settles into register once.

**Example:**

```json
{
  "heading": "Gift certificates",
  "intro": "Give a class instead of a thing. Choose an amount, write a line, and the certificate is ready to print or to send on the day you pick.",
  "noScript": "The gift certificate demo needs JavaScript. You can always call the studio to buy one.",
  "amounts": [
    {
      "amount": 50
    },
    {
      "amount": 85
    },
    {
      "amount": 150
    }
  ],
  "words": {
    "headMake": "Make a certificate",
    "amountLegend": "Amount",
    "otherLabel": "Other",
    "otherInputLabel": "Amount, in dollars",
    "otherHelp": "Anything from $25 to $300, in whole dollars.",
    "amountError": "Choose an amount from $25 to $300.",
    "toLabel": "To",
    "toError": "Who is it for?",
    "fromLabel": "From",
    "fromError": "Who is it from?",
    "messageLabel": "Message (optional)",
    "messageHelp": "A line or two, up to 140 characters.",
    "countLeft": "left",
    "deliveryLegend": "How should it get there?",
    "deliveryPrint": "Print it at home",
    "deliveryEmail": "Email it on a date",
    "dateLabel": "Send it on",
    "dateError": "Pick a day between tomorrow and a year from now.",
    "recipientLabel": "Their email",
    "recipientError": "Please enter an email address, like name@example.com.",
    "previewHeading": "Your certificate",
    "certTitle": "Gift certificate",
    "certGood": "Good for any class at our studio.",
    "certTo": "To",
    "certFrom": "From",
    "certToEmpty": "Someone lucky",
    "certFromEmpty": "Someone fond of them",
    "certCode": "Code",
    "certCodePending": "Made when you confirm",
    "toReview": "Review the certificate",
    "headReview": "Check it over",
    "rowAmount": "Amount",
    "rowTo": "To",
    "rowFrom": "From",
    "rowMessage": "Message",
    "rowDelivery": "Delivery",
    "change": "Change",
    "totalLabel": "Total",
    "payHeading": "Payment",
    "back": "Back",
    "confirmButton": "Confirm certificate",
    "deliveryPrintSummary": "Print it at home",
    "deliveryEmailSummary": "Email on",
    "doneHeading": "Your certificate is ready.",
    "doneLead": "Here it is, with its code.",
    "useIt": "Use it in the booking above",
    "another": "Make another certificate",
    "printNote": "On a real site you would print this page, or the email would arrive on the day you chose."
  }
}
```

## Print studio: how a class goes (`workshops-steps`)

How a class goes, as four numbered steps (a real sequence), each with a short line.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Four columns on a computer, a single column on a phone, with large blue numerals over a pink offset copy.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `steps` | Steps | yes | 3 to 5 items |
| `steps[].title` | Title | yes | up to 40 characters |
| `steps[].body` | Description | yes | up to 240 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "How a class goes",
  "intro": "A short line.",
  "steps": [
    {
      "title": "Arrive",
      "body": "Come a few minutes early."
    },
    {
      "title": "Make",
      "body": "We print together."
    },
    {
      "title": "Leave",
      "body": "Take it home."
    }
  ]
}
```

## Print studio: the room and the people (`workshops-studio`)

The studio: a wide photo of the room, a few lines about it, the two printers who teach shown as initials blocks (never faces), and two practical notes (what to wear, ages).

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A deep-blue band: the room photo framed with a pink offset, the teachers as pink initials blocks, the notes in two columns.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 260 characters |
| `image` | Photo of the room | no | a picture under /images/ with real alt text, shape 16:9 |
| `teachersHeading` | Heading over the teachers | yes | up to 40 characters |
| `teachers` | Teachers | yes | 1 to 3 items |
| `teachers[].initials` | Initials | yes | up to 8 characters |
| `teachers[].role` | Role | yes | up to 60 characters |
| `teachers[].about` | Bio | yes | up to 200 characters |
| `notes` | Good to know | yes | 1 to 3 items |
| `notes[].title` | Title | yes | up to 40 characters |
| `notes[].text` | Words | yes | up to 220 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "The studio",
  "intro": "A bright room with a big table.",
  "teachersHeading": "Who teaches",
  "teachers": [
    {
      "initials": "A. B.",
      "role": "Teaches printing",
      "about": "Likes ink."
    }
  ],
  "notes": [
    {
      "title": "What to wear",
      "text": "Clothes that can get ink on them."
    }
  ]
}
```

## Print studio questions (`workshops-questions`)

The questions people ask before they book (cancelling, groups, parking, what is included, never having done it), each opening to a short plain answer.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Questions in bold blue between thin rules; each opens in place.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `items` | Questions | yes | 3 to 8 items |
| `items[].question` | Question | yes | up to 100 characters |
| `items[].answer` | Answer | yes | up to 420 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Questions",
  "items": [
    {
      "question": "A sample question?",
      "answer": "A sample answer."
    },
    {
      "question": "Another sample question?",
      "answer": "Another sample answer."
    },
    {
      "question": "A third sample question?",
      "answer": "A third sample answer."
    }
  ]
}
```

## Print studio footer (`workshops-footer`)

The sample studio's footer: the business's name, city, phone number, email and opening hours, and a link back to the top.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Deep blue band with the name in heavy white type over a pink offset copy, the contact lines beside it and the link to the top.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `top` | Link back to the top | no | button words up to 30 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "top": {
    "label": "Back to the top",
    "href": "/demos/workshops#top"
  }
}
```

## Bakery header (`bakery-header`)

The sample bakery's header: a striped awning, the business's name painted as a shop sign with a small drawn orange, the phone number and one link to the order-ahead form. There is no menu; the page is one long sheet.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Green and white awning with scalloped edge over a butter-colored bar: the sign on the left, the phone and the order button on the right.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `descriptor` | Words under the name | yes | up to 60 characters |
| `action` | Order button | no | button words up to 30 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "descriptor": "Bakehouse and cafe, Fullerton",
  "action": {
    "label": "Order ahead",
    "href": "/demos/bakery#order"
  }
}
```

## Bakery opening (`bakery-hero`)

The sample bakery's first screen: a big headline, a live open-now line worked out in the browser from the hours on the page, two actions (today's bake and order ahead) and one photo of the pastry case.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Needs JavaScript:** The open-now line is worked out in the browser from the hours on the page. Without JavaScript the line is left empty and the hours section shows the week.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Butter page, the headline in heavy serif type on the left, the photo on a white card tilted a little on the right; they stack on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `title` | Headline | yes | up to 90 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `openText` | Words while open. {close} becomes the closing time. | yes | up to 60 characters |
| `closedText` | Words while closed. {day} becomes today, tomorrow or a weekday, and {time} the opening time. | yes | up to 80 characters |
| `bakeAction` | First button | no | button words up to 30 characters, a link, and optionally its look (button or link) |
| `orderAction` | Second button | no | button words up to 30 characters, a link, and optionally its look (button or link) |
| `image` | Photo of the pastry case | no | a picture under /images/ with real alt text, shape 4:3; an uploaded one also gets a copy for phones |

**Motion:** No entrance motion. The hero plays a short entrance in the demo stylesheet; the open-now line appears after load without movement.

**Example:**

```json
{
  "title": "Fresh bread and pastry, baked every morning.",
  "intro": "Rye, morning buns and good coffee.",
  "openText": "Open now, until {close}",
  "closedText": "Closed now. Opens {day} at {time}",
  "bakeAction": {
    "label": "See today's bake",
    "href": "/demos/bakery#bake"
  },
  "orderAction": {
    "label": "Order ahead",
    "href": "/demos/bakery#order"
  }
}
```

## Bakery today's bake (`bakery-bake`)

Today's bake as a kitchen ticket rail: a steel rail with a paper ticket clipped to it for each bake, with its amount and oven time. After the page loads, tickets whose oven time has passed (by the visitor's clock) get an "Out of the oven" stamp. On a phone the rail scrolls sideways in a labelled region.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#bake` (links can point to it; it cannot be changed).

**Needs JavaScript:** The Out of the oven stamps are worked out in the browser from the visitor's clock. Without JavaScript every ticket shows its oven time.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A steel rail with paper tickets hung from clips, each tilted a little; the bottom edge is torn. Four to a row on a computer.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `hint` | Words shown on a phone | yes | up to 60 characters |
| `railLabel` | Words read aloud for the tickets | yes | up to 80 characters |
| `laterLabel` | Words before the oven time | yes | up to 16 characters |
| `outLabel` | Words stamped on a finished bake | yes | up to 24 characters |
| `tickets` | Bakes, earliest first | yes | 3 to 12 items |
| `tickets[].time` | Time out of the oven | yes | up to 10 characters |
| `tickets[].name` | Title | yes | up to 40 characters |
| `tickets[].note` | Description | yes | up to 60 characters |
| `tickets[].amount` | Details | yes | up to 24 characters |
| `note` | Words under the tickets | yes | up to 200 characters |

**Motion:** No entrance motion. The rail plays its own one-time moment in the demo stylesheet: the tickets drop on and settle.

**Example:**

```json
{
  "heading": "Today's bake",
  "intro": "What comes out of the oven, and when.",
  "hint": "Swipe sideways for the rest of the bake",
  "railLabel": "Today's bake, one ticket for each bake",
  "laterLabel": "Out at",
  "outLabel": "Out of the oven",
  "tickets": [
    {
      "time": "6:30 am",
      "name": "Morning buns",
      "note": "Orange sugar",
      "amount": "3 trays"
    },
    {
      "time": "7:30 am",
      "name": "Country rye",
      "note": "Caraway",
      "amount": "24 loaves"
    },
    {
      "time": "10:30 am",
      "name": "Focaccia",
      "note": "Rosemary",
      "amount": "4 slabs"
    }
  ],
  "note": "Times are when it leaves the oven."
}
```

## Bakery menu (`bakery-menu`)

The sample bakery's menu on one paper card: coffee, pastry, bread and lunch, each item with its price on a dotted leader and a short line where it helps. One column on a phone, two on a computer. Three photos sit above it.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): A cream paper card with dotted leaders and tabular prices; section names in heavy serif type.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 200 characters |
| `bunImage` | Photo of a morning bun | no | a picture under /images/ with real alt text, shape 1:1 |
| `loavesImage` | Photo of rye loaves | no | a picture under /images/ with real alt text, shape 4:5 |
| `espressoImage` | Photo of an espresso | no | a picture under /images/ with real alt text, shape 1:1 |
| `sections` | Parts of the menu | yes | 2 to 6 items |
| `sections[].name` | Name | yes | up to 24 characters |
| `sections[].note` | Words about this part | no | up to 60 characters |
| `sections[].items` | Items | yes | 1 to 10 items |
| `sections[].items[].name` | Item | yes | up to 50 characters |
| `sections[].items[].price` | Price | yes | up to 8 characters |
| `sections[].items[].description` | Description | no | up to 100 characters |
| `note` | Words under the menu | yes | up to 200 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "The menu",
  "intro": "Everything is baked here.",
  "sections": [
    {
      "name": "Coffee",
      "items": [
        {
          "name": "Drip",
          "price": "$3.25"
        },
        {
          "name": "Latte",
          "price": "$5.25",
          "description": "Whole or oat milk"
        }
      ]
    },
    {
      "name": "Bread",
      "note": "Baked every day",
      "items": [
        {
          "name": "Country rye",
          "price": "$11"
        }
      ]
    }
  ],
  "note": "Prices are before tax."
}
```

## Bakery hours and where to find it (`bakery-hours`)

A green band with the business's opening hours, a row for each run of days, today's row marked once the page has loaded, and where to find the shop (the city and parking, no street address) with the phone number and email. Other parts of the page read these hours: the open-now line and the order form's pickup days.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#hours` (links can point to it; it cannot be changed).

**Needs JavaScript:** Today's row is marked in the browser from the visitor's clock. Without JavaScript the hours are complete, only without the marker.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Grove-green band; the week's hours on the left with today's row lit, the place and phone on the right.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `todayLabel` | Word on today's hours | yes | up to 12 characters |
| `findHeading` | Heading beside the hours | yes | up to 60 characters |
| `findText` | Words about finding you. The city and parking, no street address. | yes | up to 240 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Hours",
  "todayLabel": "Today",
  "findHeading": "Find us",
  "findText": "We're in Fullerton, with parking nearby."
}
```

## Bakery order-ahead form (`bakery-order`)

The order-ahead form that sends nothing: a pickup pre-order (items with quantity steppers and a running total, a pickup day from tomorrow, a time, name and phone) or a catering request (head count, date, time, kind of spread, details, name, email, phone). Pickup days and times come from the opening hours on the page. On submit it shows what a real shop would say, a summary, and a line that nothing was sent.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Fixed anchor:** `#order` (links can point to it; it cannot be changed).

**Needs JavaScript:** The form, its running total and its pickup days run in the browser; nothing is sent. The phone link works without JavaScript.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The rules and a photo beside a white card holding the form; two radio cards choose the kind of order. They stack on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Words under the heading | yes | up to 240 characters |
| `rules` | Ordering rules | yes | 2 to 4 items |
| `rules[].text` | Rule | yes | up to 100 characters |
| `image` | Photo of a box of pastries | no | a picture under /images/ with real alt text, shape 3:2 |
| `cutoffHour` | Latest hour to order for the next day. On a 24-hour clock: 14 is 2 pm. | yes | a whole number from 8 to 20 |
| `typeLegend` | Question above the two kinds of order | yes | up to 60 characters |
| `preorderName` | Name of the pickup order | yes | up to 40 characters |
| `preorderHint` | Words about the pickup order | yes | up to 90 characters |
| `cateringName` | Name of the catering request | yes | up to 40 characters |
| `cateringHint` | Words about catering | yes | up to 90 characters |
| `itemsLegend` | Heading above the items | yes | up to 60 characters |
| `items` | Things to order ahead | yes | 4 to 10 items |
| `items[].name` | Item | yes | up to 40 characters |
| `items[].price` | Price | yes | up to 8 characters |
| `totalLabel` | Word before the total | yes | up to 16 characters |
| `dayLegend` | Heading above the pickup days | yes | up to 40 characters |
| `dayHint` | Words under the pickup day heading | yes | up to 120 characters |
| `closedTag` | Word on a closed day | yes | up to 12 characters |
| `lateTag` | Word on a day that is too late | yes | up to 16 characters |
| `timeLabel` | Words above the pickup time | yes | up to 40 characters |
| `timeChoose` | First choice in the time list | yes | up to 30 characters |
| `timeWait` | Time list before a day is picked | yes | up to 30 characters |
| `nameLabel` | Words above the name box | yes | up to 40 characters |
| `phoneLabel` | Words above the phone box | yes | up to 40 characters |
| `noteLabel` | Words above the note box | yes | up to 60 characters |
| `submitPreorder` | Pickup order button | yes | up to 40 characters |
| `countLabel` | Words above the head count | yes | up to 40 characters |
| `countHelp` | Words about the head count | yes | up to 60 characters |
| `dateLabel` | Words above the catering date | yes | up to 40 characters |
| `dateHelp` | Words about the catering date | yes | up to 80 characters |
| `cateringTimeLabel` | Words above the catering time | yes | up to 40 characters |
| `kindsLegend` | Heading above the kinds of spread | yes | up to 60 characters |
| `kinds` | Kinds of spread | yes | 2 to 6 items |
| `kinds[].text` | Kind | yes | up to 30 characters |
| `detailsLabel` | Words above the details box | yes | up to 60 characters |
| `emailLabel` | Words above the email box | yes | up to 40 characters |
| `submitCatering` | Catering request button | yes | up to 40 characters |
| `preorderDoneTitle` | Heading after a pickup order | yes | up to 120 characters |
| `cateringDoneTitle` | Heading after a catering request | yes | up to 120 characters |
| `summaryHeading` | Heading above the summary | yes | up to 40 characters |
| `newOrder` | Button to start again | yes | up to 30 characters |
| `stepperFewer` | Words read aloud on the minus button. {item} becomes the item. | yes | up to 40 characters |
| `stepperMore` | Words read aloud on the plus button. {item} becomes the item. | yes | up to 40 characters |
| `errors` | Error messages | yes | a group of fields |
| `errors.items` | No items | yes | up to 80 characters |
| `errors.day` | No pickup day | yes | up to 80 characters |
| `errors.time` | No time | yes | up to 80 characters |
| `errors.name` | No name | yes | up to 80 characters |
| `errors.phone` | Phone number too short | yes | up to 80 characters |
| `errors.email` | Email does not look right | yes | up to 80 characters |
| `errors.count` | Head count out of range | yes | up to 80 characters |
| `errors.date` | Date too soon or missing | yes | up to 80 characters |
| `errors.closed` | Date on a day we are closed | yes | up to 80 characters |
| `errors.kinds` | No kind of spread | yes | up to 80 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks; steppers and chips answer presses.

**Example:**

```json
{
  "heading": "Order ahead",
  "intro": "Skip the line for your pickup, or ask us to cater a group.",
  "rules": [
    {
      "text": "Pickup orders by 2 pm the day before."
    },
    {
      "text": "Catering needs three days' notice."
    }
  ],
  "cutoffHour": 14,
  "typeLegend": "What are you ordering?",
  "preorderName": "Pickup pre-order",
  "preorderHint": "Ready when you walk in.",
  "cateringName": "Catering for a group",
  "cateringHint": "For ten people or more.",
  "itemsLegend": "What would you like?",
  "items": [
    {
      "name": "Morning bun",
      "price": "$4.75"
    },
    {
      "name": "Butter croissant",
      "price": "$4.25"
    },
    {
      "name": "Country rye",
      "price": "$11"
    },
    {
      "name": "Focaccia slab",
      "price": "$6"
    }
  ],
  "totalLabel": "Total",
  "dayLegend": "Pickup day",
  "dayHint": "Tomorrow through next week.",
  "closedTag": "closed",
  "lateTag": "too late",
  "timeLabel": "Pickup time",
  "timeChoose": "Choose a time",
  "timeWait": "Pick a day first",
  "nameLabel": "Name",
  "phoneLabel": "Phone",
  "noteLabel": "Anything we should know? (optional)",
  "submitPreorder": "Send my pickup order",
  "countLabel": "How many people?",
  "countHelp": "From 10 to 200.",
  "dateLabel": "Date",
  "dateHelp": "At least three days from today.",
  "cateringTimeLabel": "Time",
  "kindsLegend": "What kind of spread?",
  "kinds": [
    {
      "text": "Breakfast pastries"
    },
    {
      "text": "Bread and spreads"
    }
  ],
  "detailsLabel": "Details",
  "emailLabel": "Email",
  "submitCatering": "Send my catering request",
  "preorderDoneTitle": "Got it. We'll text you by 4 pm the day before to confirm.",
  "cateringDoneTitle": "Got it. We'll email you within a day to talk it through.",
  "summaryHeading": "What you asked for",
  "newOrder": "Start a new order",
  "stepperFewer": "One fewer {item}",
  "stepperMore": "One more {item}",
  "errors": {
    "items": "Add at least one item.",
    "day": "Pick a pickup day.",
    "time": "Choose a time.",
    "name": "Tell us your name.",
    "phone": "Enter a phone number we can text.",
    "email": "Enter an email address like name@example.com.",
    "count": "Enter a head count from 10 to 200.",
    "date": "Pick a date at least three days out.",
    "closed": "We're closed that day. Pick another.",
    "kinds": "Choose at least one kind."
  }
}
```

## Bakery who bakes (`bakery-people`)

Who is behind the counter: a wide photo of flour on the bench, a short paragraph and the two bakers shown by their initials in round stamps (never a face).

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): The wide photo on the left and the words on the right; initials in round stamps. They stack on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `body` | Paragraph | yes | up to 420 characters |
| `people` | People | yes | 1 to 3 items |
| `people[].initials` | Initials | yes | up to 6 characters |
| `people[].role` | Role | yes | up to 80 characters |
| `image` | Photo of flour and dough on the bench | no | a picture under /images/ with real alt text, shape 16:9 |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Who bakes",
  "body": "Two of us run the place.",
  "people": [
    {
      "initials": "J. O.",
      "role": "Bakes the bread and pastry."
    }
  ]
}
```

## Bakery questions (`bakery-questions`)

Four or five questions a neighbor asks (allergies, gluten, when the bread sells out, whole cakes, parking), each opening to a short plain answer.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Serif question lines between dotted rules; each opens in place.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `items` | Questions | yes | 3 to 8 items |
| `items[].question` | Question | yes | up to 100 characters |
| `items[].answer` | Answer | yes | up to 420 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "heading": "Questions",
  "items": [
    {
      "question": "A sample question?",
      "answer": "A sample answer."
    },
    {
      "question": "Another sample question?",
      "answer": "Another sample answer."
    },
    {
      "question": "A third sample question?",
      "answer": "A third sample answer."
    }
  ]
}
```

## Bakery footer (`bakery-footer`)

The sample bakery's footer: the business's name, city, phone, email and opening hours, and a plain allergy line.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. A sample site's section, drawn in that business's own design with its own buttons.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Dark rye brown with the name in butter-colored serif type and the contact lines in a row.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `allergy` | Allergy line | yes | up to 200 characters |

**Motion:** No entrance motion. A sample site moves nothing unless the visitor asks.

**Example:**

```json
{
  "allergy": "Our kitchen handles wheat, milk, eggs and nuts."
}
```

## What I set up (`apps-setup`)

A heading and a sentence on the left, and on the right the things set up for the owner, each with a small heading and a line, separated by fading lines.

**Where it can go:** anywhere, up to 2 times. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading and sentence beside the list on wide screens; stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | Sentence under the heading | yes | up to 300 characters |
| `items` | Things set up | yes | 1 to 6 items |
| `items[].title` | Small heading | yes | up to 60 characters |
| `items[].body` | One or two sentences | yes | up to 400 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "What I set up",
  "intro": "One sentence on where the work happens and what the owner can expect.",
  "items": [
    {
      "title": "A tool that fits how you sell",
      "body": "What it is, in one or two plain sentences."
    },
    {
      "title": "A second tool",
      "body": "What it does for the owner, in a sentence."
    }
  ]
}
```

## Past work cards (`past-work-cards`)

A heading, one line, one to four project cards with a screenshot, a sentence and a link each, and one link under them.

**Where it can go:** anywhere, up to 2 times. This is one of this site's own blocks.

**Buttons of its own:** none. Each card has its own link.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Heading and line, the cards side by side, then the link.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `intro` | One line under the heading | yes | up to 120 characters |
| `cards` | Project cards | yes | 1 to 4 items |
| `cards[].name` | Project | yes | up to 60 characters |
| `cards[].body` | One sentence | yes | up to 200 characters |
| `cards[].link` | Link. Usually a project on Past work, written /past-work#name. | yes | button words up to 40 characters, a link, and optionally its look (button or link) |
| `cards[].image` | Screenshot. Shown at its own shape, never cropped. | yes | a picture under /images/ with real alt text, shape 16:9 |
| `more` | Link under the cards | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "Past work",
  "intro": "Projects I have built, in a line.",
  "cards": [
    {
      "name": "A project",
      "body": "What it does for its owner, in one sentence.",
      "link": {
        "label": "Read the project →",
        "href": "/past-work"
      },
      "image": {
        "src": "/images/examples/vase-and-pears.jpg",
        "alt": "Abstract still life: a pale vase and two pears in soft window light"
      }
    }
  ],
  "more": {
    "label": "See past work →",
    "href": "/past-work"
  }
}
```

## Short text columns (`text-columns`)

Two or three short parts side by side on wide screens and one under the other on a phone, each with a heading and a paragraph or a numbered list, and optionally a link.

**Where it can go:** anywhere, up to 4 times. This is one of this site's own blocks.

**Buttons of its own:** none. Each column has its own links.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Parts side by side from a tablet up, stacked on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `columns` | Parts | yes | 2 to 3 items |
| `columns[].heading` | Heading | yes | up to 60 characters |
| `columns[].body` | Paragraph. The step names fill in by themselves. | no | up to 400 characters |
| `columns[].inlineLink` | Link inside the paragraph. Sits right after the paragraph text; anything that follows it goes in 'After the link'. | no | button words up to 60 characters, a link, and optionally its look (button or link) |
| `columns[].afterLink` | After the link | no | up to 40 characters |
| `columns[].steps` | Numbered items | no | 0 to 6 items |
| `columns[].steps[].lead` | Bold lead-in | yes | up to 80 characters |
| `columns[].steps[].rest` | Rest of the item | yes | up to 200 characters |
| `columns[].more` | Link under the part | no | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "columns": [
    {
      "heading": "A first short part",
      "body": "One or two sentences that say it plainly."
    },
    {
      "heading": "A second short part",
      "body": "One or two sentences that say it plainly.",
      "more": {
        "label": "See the about page →",
        "href": "/about"
      }
    }
  ]
}
```

## Who does what (`people-pair`)

A heading and one to four people side by side, each with a photo, a name, a title and a few words about what they do.

**Where it can go:** anywhere, up to 2 times. This is one of this site's own blocks.

**Buttons of its own:** up to 2, in `buttons`, under the section's words or beside its own button. Leave it out for none.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Two people side by side on wide screens (up to four across), stacked on a phone; photo above name, title and words.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `people` | People | yes | 1 to 4 items |
| `people[].photo` | Photo. A portrait, cropped to 4:5. | yes | a picture under /images/ with real alt text, shape 4:5 |
| `people[].name` | Name | yes | up to 80 characters |
| `people[].title` | Title. It may wrap onto a second line. | yes | up to 80 characters |
| `people[].body` | A few words | yes | up to 400 characters |
| `buttons` | Buttons | no | 0 to 2 items |
| `buttons[].action` | Button | yes | button words up to 40 characters, a link, and optionally its look (button or link) |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "Who does what",
  "people": [
    {
      "photo": {
        "src": "/images/examples/window-light.jpg",
        "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
      },
      "name": "First person",
      "title": "Founder and builder",
      "body": "A few words about what this person does and how they work with clients."
    },
    {
      "photo": {
        "src": "/images/examples/window-light.jpg",
        "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
      },
      "name": "Second person",
      "title": "Designer and checker",
      "body": "A few words about the other half of the business and what they take care of."
    }
  ]
}
```

## Outside of work (`outside-work`)

A heading, a paragraph and an optional button beside a small cluster of four photos in mixed shapes.

**Where it can go:** anywhere, once. This is one of this site's own blocks.

**Buttons of its own:** none. It has its own button.

**Variants** (set with `variant`; the first is used when it is left out):

- `default` (default): Words on the left, the photo cluster on the right; the words first and the photos below on a phone.

**Fields** (inside `content`):

| Field | What it is | Required | Limits |
| --- | --- | --- | --- |
| `heading` | Heading | yes | up to 60 characters |
| `body` | Paragraph | yes | up to 800 characters |
| `cta` | Button. The address @booking means your booking link. | no | button words up to 60 characters, a link, and optionally its look (button or link) |
| `wideLarge` | Wide photo, large. Spans the top of the cluster. | yes | a picture under /images/ with real alt text, shape 3:2 |
| `tallLarge` | Tall photo, large. Bottom left of the cluster; a mood photo works well here. | yes | a picture under /images/ with real alt text, shape 4:5 |
| `wideSmall` | Wide photo, small. Shown small, so a small file is fine. | yes | a picture under /images/ with real alt text, shape 3:2 |
| `tallSmall` | Tall photo, small. Shown small, so a small file is fine. | yes | a picture under /images/ with real alt text, shape 4:5 |

**Motion:** No entrance motion. Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none.

**Example:**

```json
{
  "heading": "Outside of work",
  "body": "A short paragraph about what you do when you are not working, in your own words.",
  "cta": {
    "label": "Book a free 20-minute call →",
    "href": "@booking"
  },
  "wideLarge": {
    "src": "/images/examples/window-light.jpg",
    "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
  },
  "tallLarge": {
    "src": "/images/examples/window-light.jpg",
    "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
  },
  "wideSmall": {
    "src": "/images/examples/window-light.jpg",
    "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
  },
  "tallSmall": {
    "src": "/images/examples/window-light.jpg",
    "alt": "Abstract still life: a round stool and a plant pot beneath a bright window"
  }
}
```
