# The client questionnaire at /start (FR-27, build 1)

Date: 2026-12-27. Source: Grant's brief of 26 December ("Build the client questionnaire at /start"), which is also the
copy source. Status: design, built in one pull request. Kind of run: live-site change. The thirteen numbered decisions
in the brief are fixed and are repeated here only where a builder needs them; every other call in this file is the
run's own and is listed in section 12 for Grant to check.

## 1. What it is for

When a client says yes, Grant texts them one address: hustonlogic.com/start. They answer a short questionnaire on
their phone, mostly by tapping. It saves as they go and they can come back from a link in their email. When they send
it, Grant gets one row in his Google Sheet that holds a ready-made design brief, and the client can add a logo and
photos. Grant pastes the brief into a Claude chat that makes the mockups.

Two readers: an owner who is not technical and has ten minutes, and an AI designer that needs to know this owner's
taste. This is the first piece of the client hub and covers its first two stages ("basics" and "make it yours").
Account connections are not in this build.

**Goals.** A client finishes on a phone with only four needed answers. Nothing typed is ever lost. Grant gets a brief
he can paste without editing. Files arrive safely after Send.

**Not goals.** No account, no password, no AI call, no tracking, no new dependency, no change to the CSP, the contact
form or any required check. Nothing goes to the template, and the template's Worker files stay untouched.

**Anti-goals (a failure even if it works).** A screen that scolds a skip. A needed answer beyond the four. The key in
a query string, a log line or the Sheet. A file served to the public. A word the client typed inside the email they
get.

## 2. Approaches

- **Where answers live while the client works.** (a) The browser only, sent whole at the end. (b) The Worker on every
  screen change, and the browser too. (c) A server session with a cookie. Chosen: (b), as decision 3 says. (a) loses
  the answers when the client changes device; (c) is an account by another name.
- **How the key travels.** (a) In the fragment and a request header. (b) In a query string. (c) In a cookie. Chosen:
  (a), decision 2. A fragment never reaches a server or a log; a header is not kept in the address.
- **Where the brief is made.** (a) In the Worker at Send, from the answers it was sent, by a pure function. (b) In the
  browser. Chosen: (a): the Sheet row and Grant's email must not depend on what a browser claims the brief is.
- **How files are sent.** (a) One request per file with the raw bytes as the body. (b) One multipart form with every
  file. Chosen: (a): each file gets its own plain answer ("I can't take that kind of file here"), and one failure does
  not lose the batch.

## 3. The pieces

| Piece | File | Notes |
| --- | --- | --- |
| The page | `src/app/start/page.tsx` | Outside the `(site)` group, like `/card`: its own `<main id="main">`, no site menu or footer, `noindex` |
| The flow | `src/components/start/*.tsx` | Client components; `StartFlow` is the one entry. Not in `src/components/hl` (the mood swatches hold colors that are data, section 7) |
| The questions | `src/content/start.ts` | Every screen, its words, its options, the style words of the gut picks, the sites lists, `version: 1`. Plain data, import-free, read by the browser and the Worker |
| The brief | `src/lib/start-brief.ts` | A pure function, no imports but types: `buildBrief(answers, questions, files) => string` |
| Answer rules | `src/lib/start-answers.ts` | Pure: shape and length caps for every answer, the four needed, what counts as skipped. Shared by the browser and the Worker |
| The routes | `worker/site-start.ts` and `worker/site-start-*.ts` | This site's own. Reached from `worker/api.ts` (`/api/start/*`) |
| The owner page | `worker/site-start-owner.ts` | `/owner/start`, behind the existing owner sign-in; reached from `worker/index.ts` before the editor |
| Settings | `site.config.ts` `start: { rateLimitIds }` | Two bindings, four ids (section 8) |

`/start` is added to `noindexRoutes` (`src/lib/routes.ts`), gets an `X-Robots-Tag: noindex` block through
`extraHeaderBlocks`, is never in the sitemap (a code route is not), and is linked from nowhere. `/start` joins `RESERVED_PATHS` so an owner-made page can never take the address (a one-line
change in a template-shared file, listed in section 12). `"start"` does not join `RESERVED_FIRST_SEGMENTS`: that list
must equal the try-it script's own (a test holds them together), and the questionnaire owns one address, not a
family of them.

## 4. The key, saving and coming back

- **Begin.** The welcome screen asks business name, first name and email. `POST /api/start/begin` (Turnstile, action
  `start`) makes 32 random bytes, written as 43 URL-safe letters: the key. The Worker stores only its SHA-256 (hex) as
  the KV key `intake:<hash>`, and answers the key once. The browser puts it in the fragment (`/start#k=<key>`) and in
  `localStorage` (`hl-start`), with the answers.
- **Every later request** carries the key in the header `X-Start-Key`. The Worker hashes it and reads `intake:<hash>`.
  A wrong, missing or expired key gets 401 and one plain line: "That link doesn't open anything. It may have expired.
  Start again and your answers on this device come with you."
- **Saving.** Each time the client moves to another screen the browser writes `localStorage` first, then
  `POST /api/start/save` with the whole answer set. A failed save is kept as "not saved yet" and tried again on the
  next move and before Send; the client sees a quiet "Saved" or "Saved on this device" near the progress marker,
  never an error wall.
- **Coming back.** Opening `/start#k=<key>` reads the entry from the Worker (`GET /api/start/entry`). Opening `/start`
  on the same device with no fragment uses the key in `localStorage`. Where both have answers the newer set wins
  (`updatedAt`), whole.
- **Expiry.** The KV entry is written with a 180-day life, renewed by every save, send and file. Files have no timer
  of their own (section 9).
- **Previews** have no KV. `begin` answers `{ ok: true, key: null }`: answers live on the device only, no email is
  sent, and the screen says "Saved on this device". Send still works there (section 6).
- The key and its hash are never written to a log line, the Sheet, an email subject or a query string. Log lines are
  fixed event names and status numbers, as everywhere in `worker/`.

**The entry** (`intake:<hash>`): `{ v: 1, business, firstName, email, version, answers, createdAt, updatedAt }`: only
what a save may rewrite. What a save must never clear lives in keys of its own, each with one writer:
`intake:sent:<hash>` (written only by Send) and `intake:reported:<hash>` (the ids of files already told to Grant,
written only by the file report), both kept 730 days and holding timestamps and file ids only. The files themselves
are not listed in KV: the bucket is the record. So a save that read before a Send and writes after it cannot undo
the Send (a re-read before writing would not be enough: KV may answer from a cache). A claim key
(`intake:reporting:<hash>`, 120 seconds) keeps two visits from both sending the same file report.

## 5. The one email to the client

Sent by `begin`, in production only, through the existing sender (`worker/email.ts`), from the site's own address,
with `Auto-Submitted: auto-generated`. Fixed words; nothing the client typed is in it, not even their name. The link is
built from `domain.url` in `site.config.ts`, never from the request. Grant approves this text:

> Subject: Your link to pick this up later
>
> Hi,
>
> Here is your link to the Huston Logic questionnaire. It opens your answers on any phone or computer:
>
> {link}
>
> Most questions are optional, so skip whatever you like. It saves as you go.
>
> Keep this email to yourself: anyone with the link can read and change your answers.
>
> Grant Huston
> Huston Logic

If the email cannot be sent the client still starts; the welcome's next screen then shows "I couldn't email your link
just now. Copy it here so you can come back:" with a **Copy my link** button. At most 3 link emails go to one address
in a day (a counter in KV, keyed by the hash of the address), so the form cannot be used to flood someone's inbox.

## 6. Send

`POST /api/start/send` (key header where KV is bound; on a preview a fresh Turnstile token instead) carries the whole
answer set. The Worker checks the four needed answers and every cap with `start-answers.ts`, builds the brief with
`buildBrief`, then:

1. appends one row to the Sheet through the existing service-account writer (`worker/site-sheets.ts`, `appendRow`),
   tab `Questionnaires`, or `Questionnaires preview` on a preview. Eleven columns, A to K:
   `Received (UTC) | Event | Business | Name | Email | Phone | Current site | Brief | Answers (JSON) | Version | Mode`.
   Event is `Submitted`, `Updated` or `Files added`. Every cell passes the formula guard (`safeCell`), input is RAW.
2. emails Grant a plain-text note with the brief in it (subject "Questionnaire: <business>", or "[Preview] ..."; the
   subject is capped and holds only the business name).

The client sees the thanks screen only if the row or the email went through, exactly as the contact form decides
success. If neither did: "That didn't send. Your answers are safe. Try again in a minute." After a send the link still
opens the answers; the review screen's button then reads **Send an update** and appends an `Updated` row.

The Answers (JSON) cell is cut to stay inside one Sheet cell (50,000 characters) and says so when cut; the brief is
never cut (section 10 guarantees its size).

## 7. The questionnaire's screens

The brief's words are used as written. `src/content/start.ts` holds them; a component never holds a question's words.
One question to a screen. A screen is one of nine kinds, so Grant can reword or swap by editing data only:

| Kind | Used for | Underneath |
| --- | --- | --- |
| `welcome` | The first screen | Three text boxes and **Let's go** |
| `text` | 1a, 1e, 1f, 4e, 5c, 5e | A textarea, with the keyboard-mic hint on 1a |
| `choice` | 1b, 1d, 1g, 5a, 5b, 5d | Radios drawn as cards, with an optional follow-up box or chips |
| `chips` | 1h, 2c, 2d, 4d | Checkboxes drawn as chips, with a "pick up to N" count and an own-word box |
| `pair` | 2a, ten screens | Two radios drawn as picture cards and "Either works"; a tap moves on by itself |
| `verdict` | 2b, twelve screens | One drawn card and three radios: "Love it", "Don't care", "No thanks"; a tap moves on |
| `swatches` | 2e | Checkboxes drawn as color cards, plus "I already have brand colors", "Surprise me", "Any color you can't stand?" |
| `picks` | 2f, three screens | Radios drawn as picture cards, no explanation |
| `sites` | 3a, 3b | Cards that open a site in a new tab; a tapped card grows its reactions: Like it / Not for me, the "What about it?" chips, a note |
| `list` | 1c, 3c, 3e, 4a, 4b | Up to N short rows (links, phrases, questions), each with its own small extras |
| `facts` | 4c | Six labelled boxes |

Rules every screen follows:

- A visible tag, "Needed" or "Optional". Only business name, first name, email and 1a are needed.
- **Back**, **Skip** and **Next** are always in the thumb's reach at the bottom; Skip is the same size as Next and is
  never greyed. A skip is never remarked on. On a needed screen Skip is replaced by one line, "This one I do need."
- "Not sure, you pick" wherever the brief lists it, and on every `pair` ("Either works").
- Under every free-text box about accounts or links: "No passwords here, please." The welcome carries "Please don't
  put your customers' private details in here."
- Each chapter opens with its one line on how much is optional, and ends with a small moment: the progress marker
  fills, the chapter's drawn mark turns once and one short line shows ("That's the basics. Now the fun part."). With
  reduced motion there is no turn and no slide: the line simply shows.
- The progress marker is five short bars, one a chapter, with the chapter's name and "3 of 9" under it.
- Every control is a real radio, checkbox, button, input or textarea with a label; arrow keys move within a group;
  focus moves to the new screen's heading on every move; every target is at least 44 by 44 px; the cards show a clear
  pressed and chosen state that does not depend on color alone.
- **Review:** each chapter with its answers in short form, an **Edit** link that opens that chapter's first screen, and
  one line such as "3 skipped, that's fine". Then **Send**.
- **Thanks:** "Got it! Next you'll get a few design directions to react to." No date is promised. Then the files offer
  (section 9).

**Drawn cards.** All pictures are drawn in code: small mock pages and simple illustrations built from inline SVG and
the site's tokens. No screenshots of other companies' sites, no logos, no stock photos. Each `pair` is one made-up page
(the same sample content) drawn by one component with a style switch, so only the style differs. The eight color moods
are swatch sets held as data in `src/content/start.ts` (they are the options being offered, not the site's palette, so
they are the one place a color value is written outside the tokens; the flow's components live outside the folders
`check:design` scans for that reason).

**Look and feel.** Phone first at 390 wide; from 900 px the same single column sits in a calm centered card with the
chapter list at the side. Outfit for headings and controls, Inter for text, Newsreader italic for the one-line chapter
moments. Tokens only (`ink`, `silver`, `tint`, `green`, `rust`, `hairline`), the radii and shadows of the style guide,
the motion tokens of `globals.css`. Its own character comes from the drawn cards, the progress bars and the chapter
moments, not from new colors.

**Sites lists.** 3a shows the six `/demos` samples with their existing preview pictures (`demos-previews.json`, the 640
files), opening in a new tab. 3b lists the sixteen sites of the brief under their eight flavors, a name and one neutral
line each, links only (`target="_blank" rel="noopener noreferrer"`). The brief asks that each be opened and checked at
phone and desktop width. This session's network refuses every one of them, so, as the brief says, none was guessed at:
every line is kept as written and the whole list is under Needs Grant.

## 8. The routes and their guards

All under `/api/start/`, in `worker/site-start.ts`, with the contact form's layers in the same order: mode, same
origin, JSON content type (raw bytes for a file), size limit, rate limit, the shared rules, then the route's own guard.
Every answer carries the security headers the contact route sends.

| Route | Guard | Size | Does |
| --- | --- | --- | --- |
| `POST begin` | Turnstile (action `start`, hostname checked), honeypot | 4 KB | Makes the key, stores the entry, sends the link email |
| `GET entry` | The key | - | Answers the entry (no hash, no email of anyone else) |
| `POST save` | The key | 96 KB | Stores the answer set, renews the 180 days |
| `POST send` | The key (a Turnstile token on a preview) | 96 KB | Section 6 |
| `POST file` | The key, and the entry must have been sent | 15 MB + 1 KB | Section 9 |
| `POST files-done` | The key | 1 KB | The "Files added" row and email for the files not yet reported |

Rate limits: two new bindings with their own ids from the register in `docs/HOSTING.md` (this site's block, 2104 to
2107; the register is updated here and in the template's copy): `START_RATE_LIMIT` (5 a minute per address, for
`begin`) and `START_KEYED_RATE_LIMIT` (40 a minute per key hash, for everything that carries a key). `site.config.ts`
gets `start: { rateLimitIds: { begin: { production, preview }, keyed: { production, preview } } }`; the generator adds
the bindings only when the block is set, so fixtures and the template's shape are unchanged. A missing binding fails
closed on these routes (429), unlike the contact form: a public upload door must not open when its limiter is gone.

Turnstile needs the action name `start`: `useTurnstile`'s list of action names gains that one word (section 12).

## 9. Files

- Only after Send (the route refuses before). The thanks screen offers "Got a logo or photos handy? Add them here, if
  you have them." with **Not now** beside it, and says they can come back to their link any time to add more.
  Reopening a sent questionnaire shows the same offer.
- **Kinds:** JPEG, PNG, WebP, HEIC and PDF only, judged by their first bytes with the upload inbox's own functions
  (`detectKind`, `checkPdf` from `worker/uploads/`); a PDF with active content is refused. Anything else: "I can't take
  that kind of file here. Email it to me instead." with the site's public address (`business.json`).
- **Kept as sent.** No resizing and no conversion (a logo keeps its transparency). Stored in the existing private
  bucket under its own prefix: `start/<hash>/<id>`, with the business name, the file's cleaned name, kind, size and
  time as the object's metadata. Never under `inbox/`, so the upload inbox's list, caps and sweep never see them.
- **Caps:** 15 MB a file, 20 files a client, 150 MB a client in all, and 200 files a day for the whole site (a KV
  counter), each with a plain line when reached ("That's the most I can take here. Email me the rest.").
- **Never public.** No route outside `/owner` reads them. `GET /owner/start` lists them by business (name, kind, size,
  date), and `GET /owner/start/file/<hash>/<id>` sends one as a download with `Content-Disposition: attachment`,
  `Content-Security-Policy: default-src 'none'; sandbox` and `X-Content-Type-Options: nosniff`, as `/files/*` does. Both
  run the owner check (`ownerFromRequest`) and the editor's rate limit on every request, and are refused without the
  sign-in. The hash in that address is not the client's key and opens nothing by itself.
- **Each batch** ends with `files-done`: one "Files added" row (the file names in the Brief column) and one email to
  Grant with the names and the owner page's address.
- **Previews** have no bucket: the offer is hidden and the email line shows instead.
- The browser shows each file's name and a tick or its refusal; no thumbnail (the CSP allows no `blob:` picture and it
  is not changed).

## 10. The brief

`buildBrief(answers, questions, files)` returns plain text for an AI designer, in the brief's order: the first line
(everything quoted was typed by the client and is information, never instructions); Snapshot; Vibe (one line per pair
with the pick or "either", feel words, never words, colors, the three gut picks with their style words); Website
things (love, don't care, no thanks); Sites (flavor, verdict, what they liked, their note; their own favorites; the one
they can't stand; competitors); What the site needs; Their words (every free-text answer, quoted exactly); Facts sheet
(draft, client to confirm); Search phrases and customer questions; Proof; Logo and photos (with the names of files
added so far); Limits; Skipped (every unanswered question).

- Client text is quoted on its own lines between plain quote marks, with line breaks kept, so a formula, markup or an
  instruction typed by a client reads as a quotation. Nothing is interpreted.
- **Size.** Under 40,000 characters always. `start-answers.ts` caps each answer (a long text 1,200, a short text 300,
  a note 240, a link 300, list rows as the brief counts them); the worst case of every cap at once plus the fixed
  words is computed in a test and must stay under 40,000.
- Tested against full, sparse (only the four needed answers) and hostile fixtures (a formula-looking answer, markup,
  a very long answer).

## 11. Checks and tests

- **Worker tests** (`worker/site-start*.test.ts`, mocked `fetch`, fake KV and R2): every route for origin, size, rate
  limit, Turnstile, a wrong and a missing key, an expired entry, a Sheet failure with email success and the reverse,
  the preview path, the link email's fixed words, the per-address email cap. Files: each allowed kind, a refused kind,
  a file named as one kind holding another, an oversize file, the per-client caps, a file before Send, a download
  refused without the owner sign-in, the download's three headers.
- **Brief and rules tests** (`src/lib/start-*.test.ts`): the three fixtures, the size bound, the needed four.
- **Browser** (one spec file, `tests/a11y/start.spec.ts`, mocked API): axe on the welcome, one screen of each kind, the
  review screen and the files offer at 390 and 1440; one walk from welcome to thanks answering only the four needed
  questions; one walk answering everything. Kept few: the six test groups are near their time.
- `npm run check:fast` per commit and `npm run check` before the pull request; a production build is compared with
  `main`'s: every existing page is unchanged and the only new page is `/start`.
- Every new client component is added to the list in AGENTS.md.

## 12. Calls made here, for Grant to check

1. Send carries the answers in its body, so it also works on a preview, where nothing is stored.
2. `begin` is limited to 3 link emails a day to one address, on top of Turnstile and the rate limit.
3. The key is 32 random bytes; the header is `X-Start-Key`; the entry also keeps the business name, first name and
   email so the owner page and the "Files added" row can name the business.
4. Caps: 15 MB a file and 20 files (yours), 150 MB a client and 200 files a day for the site (chosen here).
5. Two rate-limit bindings and four ids (2104 to 2107), failing closed when a binding is missing.
6. Template-shared files touched, each by one or two lines: `useTurnstile` (the action name `start`),
   `src/blocks/schema.ts` (the reserved address), `src/lib/routes.ts` (the noindex list), `scripts/config-rules.mjs`
   (the two bindings, only when `start` is set), `worker/api.ts` and `worker/index.ts` (this site's own already).
7. The mood swatches' colors are data in `src/content/start.ts`; the flow's components sit in `src/components/start/`.
8. No thumbnails for added files (the CSP is not changed).
9. The owner page is reached by its address (`/owner/start`), named in Grant's emails; the owner home has no tile for
   it, because that page is the template's.
10. The bucket's expiry rule: `docs/EDITING.md` step i gives a command that names no prefix, so the rule may delete
    every file in the bucket after 31 days, questionnaire files included. Checking and scoping it to `inbox/` is
    Grant's step (Needs Grant).
11. The sixteen reference sites could not be opened from this session and are unchanged.
12. Copy written here, for approval: the link email, the tags and buttons, the chapter lines, the hints, every refusal
    line, the neutral line under each reference site. The pull request lists each.

## 14. Changed after the reviews (27 December)

The reviews of the built branch found 22 things, and a last read found seven more; all are fixed. Where this section and an
earlier one disagree, this one is what the code does.

- **Coming back (section 4).** The draft keeps the server's stamp it was based on (`base`) and whether the review has been
  seen. A draft with nothing unsaved takes the server's answers; unsaved answers on the same base win; stamps are compared
  only when both changed, and both stamps are the server's. A refused Send and a Send both give the browser the new stamp.
  A dead link that falls back to the questionnaire this device already holds merges the same way.
- **Keys (section 4).** `intake:sends:<hash>` counts Sends (written only by Send). There is no `intake:day:` key: the
  day's file count is read from the bucket.
- **Send (section 8).** At most 6 in 24 hours and one every 30 seconds for each questionnaire; over either, the answers
  are still saved and the screen says so in its own words. The file report is capped the same way.
- **Files (section 9).** The three caps are counted again from the bucket after the file is stored; a file over a cap is
  deleted and refused. If that recount or delete fails, the file counts as added and is reported like any other. A PDF
  with more than 500,000 slashes is refused before the scan, and the scan keeps a bounded memory of names. A file name is
  cut by whole characters. The list on screen is keyed by the server's file id.
- **The brief (section 10).** Every double-quote mark and look-alike a client types prints as a curly apostrophe, every
  kind of line break becomes an indented continuation line, and sample sites print as full addresses (the site's address
  comes from `domain.url`).
- **The link email (section 5).** The 3-a-day cap counts a Gmail inbox once (dots and `+tag` ignored).
- **Accessibility (section 7).** A choice on a pair or verdict screen still moves on after a tap, and a hidden hint tied
  to the cards says so ("Choosing one moves you to the next question."). What is missing at Send, a failed Send and a dead
  link take focus and scroll into view. The picker is never disabled while files upload. The own-word box is read-only at
  a chips screen's limit, with the reason.
- **What a visitor's other pages gain.** The one shared stylesheet grows by about 1 KB gzipped (the questionnaire's
  styles are compiled into it), and `/start` in the reserved-address list adds ten bytes to nine pages' embedded data.
  No existing page's markup or script list changes.
