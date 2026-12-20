# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-20 (the demo AI run; the sample-sites run's pull requests and the photo passes are merged).

- **Live (merged as #106):** everything that was stacked in #95 to #102, as one pull request: the
  template's Edit mode builds 7 to 11 (still off here; try-it mode on), the Home showcase with two videos, the blog and
  its first post, four sample sites at `/demos`, the owner home, guide and note (off with the editor), prices on
  `/services`, `/insights` redirected to `/blog`. #95 to #102 and #105 are superseded by it.
- **The editor is on (19 December):** `editor.enabled` true with Grant's own values (GitHub App, two KV namespaces, the Access
  application, two owner emails); `/owner` and `/mcp` answer on the live site. Edit mode, its ask box and uploads went on in #117
  (19 December: Grant made the bucket and set `ANTHROPIC_API_KEY`).
  Two `a11y` failures came with it (20 December). (1) Cause: the build now writes the owner's guide (`/_owner/guide`), and no route
  list named it; fix: `noindexRoutes` lists it when the build has it, so it is scanned (clean) but never indexed. (2) The
  logo-then-name Style test (`edit-mode-style.spec.ts:272`, mobile) is not caused by the editor: it fails the same way on the
  photo PR (editor off). It fails now and then in CI only: 6 of 20 runs on 20 December (the first at 00:58 UTC); the
  snapshot shows the last tap never reached "Use my business name instead". It never fails here (about 170 runs, 20 of them
  with CI's own Chromium, build 1255), and the double-tap idea did not reproduce. Cause unknown; no code changed. The gift
  card and catalog failures were real races, fixed in #109 and #112.
- **CI:** the `a11y` suite runs in three shards behind the same required `a11y` check (Grant's "do the split", 19 December).
- **What is in the code and off:** collections and forms (since #73), the try-it demo's own AI (ready, caps 20 asks a day and
  3 per visitor: Needs Grant 6.14), tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards and booking.
- **Process:** `docs/PROCESS.md` follows the template at 1296279 (rules 1 to 19; unchanged at 1b28293). Cloud runs:
  `docs/CLOUD-RUNS.md` (now says: run the build command Cloudflare really runs, `npm run build:launch`).
- **Photos:** all 42 slots are placed (30 on 2026-12-19, the two newer sample sites' 12 on 2026-12-20), each checked on its Unsplash page in Grant's browser: free under the Unsplash License. Sources and photographers: `docs/photo-log.md`. A new slot needs the same pass (the place-site-photos skill, in a chat at Grant's Mac).
- **Sample sites:** six at `/demos`: the first four, Overprint Studio (print workshops in Laguna Beach; a class booking and a gift certificate purchase run in the browser to a confirmation, nothing charged or sent) and Navel & Rye Bakehouse (a cafe and bakery in Fullerton; today's bake on a ticket rail, the menu with prices, an order-ahead form that sends nothing). Each has its design direction in `docs/demos.md`. Try-it mode now keeps a sample's footer at the bottom (#119).
- **Blog:** four posts. The three from this run (what a website should cost, showing up when customers ask AI, Wix or Squarespace or a built site) are live (#110, copy approved by Grant for now); each figure is from a 2025 or 2026 source opened and read in the run. Six new photo slots, all empty (an empty slot shows nothing).
- **Stop queue:** the demo AI's account, key and switch (Needs Grant 6.14), and its privacy sentence. No dependency added.

## Needs Grant

In order:

0. **glob alert (moderate, Lighthouse test tool only):** the fix is `@lhci/cli` 0.17.0 (2026-12-09; it also moves
   Lighthouse 13.6 to 13.8), allowed from 2026-12-16 under the 7-day rule; then a PR with all checks. No visitor risk.
2. **Decide: lead-source capture.** The template sets a first-party cookie with where a visitor came from (ad, referrer)
   and adds it to every lead. It is left out here (no script, `/api/visit` is a 404). Turning it on needs privacy page
   wording, then a small PR (the root layout and `worker/api.ts`).
3. **Decide: `sameAs` in the homepage JSON-LD.** The template's search basics publish the social links (your LinkedIn)
   as the Organization's `sameAs`; AGENTS.md says no social profiles until confirmed, so the site's JSON-LD is unchanged.
4. **Launch gate:** production builds run `npm run build:launch`. The 6 placeholders in `src/content/booking.json` and
   `gift-cards.json` are skipped while booking and payments are off; turning either on needs them written first.
5. **If not done yet:** make one random value (`openssl rand -base64 32`) and set it as `INTAKE_SECRET` in this repo
   (`npx wrangler secret put INTAKE_SECRET`) and in your Pipeline copy
   (`npx wrangler secret put INTAKE_SECRET -c .copies/<your-copy>/wrangler.jsonc`), send one real test through
   hustonlogic.com/contact (the email should say "Saved to: the Pipeline app"), then ask me to make it required.
6. **Turn on the real editor and the real AI: one checklist, in this order.** Values go into `site.config.ts` or a
   `wrangler` prompt, never into chat, a PR or a log. Ask a run to do the `site.config.ts` edits once you give it the
   non-secret values. Template steps: `docs/EDITING.md` a to l, "Set it up on one site", "The ask box", "The sign-in link".
   - 6.1, 6.3, 6.4 and 6.7 are done (the editor went on in #107); their steps moved to `docs/history/STATUS-history.md`.
   - 6.2 `npx wrangler secret put GITHUB_APP_PRIVATE_KEY < path/to/key.pem`, then delete the `.pem`. You see
     "Success! Uploaded secret". Production only.
   - 6.5 *Optional, easier sign-in (the build 9 design; its "two decisions" section is not in this repo's EDITING.md, so
     check the screen names as you go).* In the same Access application set Session duration to 1 month (you then
     sign in about once a month). For a passkey: Zero Trust, Settings, Authentication, Login methods, add Google, and
     keep a passkey on that Google account; the owner list stays the gate. Skipping both costs only a code per visit.
   - 6.6 **Repo.** GitHub `ghuston/huston-tech-website`: Settings, General, turn on Allow auto-merge; Issues, Labels, New
     label `owner-request`; Watch, All activity.
   - 6.8 **Footer sign-in link (small PR after 6.7; it needs `enabled` first).** `editor.signInLink: true`,
     `npm run sync:config`, PR, merge. The footer then shows "Site owner? Sign in"; a preview never shows it.
   - 6.9 **Check the editor.** Open `https://hustonlogic.com/owner`, sign in with the emailed code, add the Claude
     connector `https://hustonlogic.com/mcp` (Settings, Connectors, Add custom connector), ask for one small text change
     and say yes, ask "is it live yet?"; `https://hustonlogic.com/site-version.json` should name the merge; try a preview
     and an undo; `https://hustonlogic.com/blocks` must be a 404.
   - 6.10 to 6.12 are done (uploads, Edit mode and its ask box went on in #117); their steps moved to the history file.
   - 6.13 **Sign in and test.** On your phone open `https://hustonlogic.com/owner` (or the footer link once 6.8 is
     live), then **Edit this site**; add it to your home screen from the tip shown. **Small ask:** tap the headline,
     Text, Rewrite it for me, type "make this shorter", Send: it says Done, marked unpublished; press Drop last ask.
     **Medium ask:** from the same screen type "Make the whole page friendlier": it shows "Here is what I think you
     want", then **Build** (5 credits); check the changes, then Undo; Publish only if you want it live. Credits show on
     `/owner`; the spend limit is the backstop.
   - 6.14 **The try-it demo's own AI: at most about $1.70 a month at its caps.** The code is ready and off. In order; the key
     goes only into the `wrangler` prompt, never into chat, a PR or a log. Check the console's screen names as you go.
     1. Anthropic console (console.anthropic.com): Settings, Workspaces, **Create workspace** `hustonlogic-try-it-demo`.
     2. That workspace's Limits: set a **monthly spend limit of $3** (the code's caps keep it under $1.70; this is the backstop).
     3. API keys, **Create key** in `hustonlogic-try-it-demo`, name `try-it demo`; copy it once.
     4. In the repo folder: `npx wrangler secret put TRY_IT_ANTHROPIC_API_KEY`, paste when asked. You see "Success! Uploaded
        secret". Production only, never the preview `base-config` command.
     5. Approve a privacy sentence (the demo sends a visitor's typed words and that page's words to Anthropic). Proposed:
        "If you try the editor demo and type an ask, your words and that page's words go to Anthropic, the company that
        makes the AI, to write the change. I don't keep them."
     6. The switch, only after step 4 (on with no secret fails the deploy): `site.config.ts`, `tryIt`, `ai`,
        `enabled: false as boolean,` becomes `enabled: true as boolean,`; then `npm run sync:config`, `npm run check`, PR,
        merge. Or ask a run: "turn on the demo AI". Then the 5-step phone check in the demo AI PR.
7. **Before the first owner-built form saves to the Sheet:** add tabs `Forms` and `Forms preview` to the contact Sheet,
   each with the header row `Received (UTC) | Form | Name | Email | Answers | Mode`. No new secret.
8. **Fill in `docs/VOICE-GUIDE.md`** (it still has the template's `[[...]]` items): the editor's AI reads it for new text.
9. **Decide:** the open choices that block no merge are in `docs/history/STATUS-history.md` (moved 2026-12-14); "turn the blog on" is done (#96).
10. Still open from before: check the live Home and /systems against the Revision 8 mockups; read the copy listed under
    "Copy written without verbatim Rev 8 text" in `docs/history/STATUS-history.md`; decide on the three review agents'
    wording ("the Huston Tech site").
11. **After the folded pull request deploys:** walk the phone and computer checks from #95's description on the live site.
    Copy still yours to approve (live under your Dec 13 rule): the showcase words and the phone line's two alternatives,
    the video captions, the blog, the post, `/demos`, the sample sites, the Websites link. Open the post's five figure
    links once (checked only through search). `/demos` has no `X-Robots-Tag`, `/demos/therapy` does. `handoff.json`
    (`plan`, `fee`) is blank for you.

14. **Photos for the two new sample sites:** done on 2026-12-20. Left for a run that can build: `npm run demos:previews`, so the /demos cards show the photos. Still yours: approve the two sites' words (written in the run, made-up businesses).

15. **The ask line and videos (15 December):** copy to approve: the ask line's words (listed in #102), the showcase's
    `stillAlt` and `typedLabel`, and the videos' words in `src/content/showcase-script.json` (yours; this site types "For the
    busywork"). Decide: whether "Stuck? Send it to Grant." should name Huston Logic, as the button does. Privacy wording before
    Edit mode is on: spoken words go to the browser's maker (Google, Microsoft or Apple) unless the device does it. Phone check: #102.
16. **Template repo (huston-logic/site-template):** port the `/_owner/guide` fix to `src/lib/routes.ts` there (any site with the
    editor on fails without it), and the catalog and gift card waits (#112, #109). The Style test (`edit-mode-style.spec.ts:272`,
    mobile) is still flaky on CI and unfixed. Tried on 20 December with CI's Chromium 1255 installed: 20 of 20 local passes; ruled
    out a double tap (the last two taps are 180 px apart) and a late save redrawing the reopened Logo screen; a late logo preview
    pushing the button was not confirmed. CI now keeps a trace of a failing test (#116): read the next failure's from the a11y
    report. Re-run once.

17. **Photos for the three new posts:** done on 2026-12-19 (see 14). The posts' copy is approved for now (Grant, 20 December).
18. **First post's figures:** decided (Grant, 20 December): leave them as they are, although BrightLocal's linked page no longer shows them.
19. **Template follow-up:** the shared link check (`src/blocks/validate.ts`, `buildPageIndex`) does not know post addresses, so a post cannot link to another post (`/blog/<slug>`). Change it in the template first, then port; then the new posts can link each other by title.
20. **Optional, Harbor & Oak sample:** its hero headline fades in from invisible, so local Lighthouse scores its performance 0.84 (the page is not in the CI audit). The bakery had the same and now rises without fading (1.00); the same small CSS change would fix it.

## For the master

- The site has two offers, Accelerated Websites and AI-Centric System Redesign (no Workflow Review, no Zoho specialty), and it shows prices: a website is $750 right now, plus hosting from $17 a month (Grant, 2026-12-14).
- hustonlogic.com form contacts go to the Pipeline app once the secret is set, with the Sheet as fallback.
- hustonlogic.com is built the template's way: pages are data files made of blocks, ready for owner editing by chat.
- The site editor, Edit mode with its ask box, and photo uploads are on for hustonlogic.com; the try-it demo's own AI is ready but off (20 asks a day, at most about $1.70 a month).
- Try-it mode (anyone can try editing hustonlogic.com, nothing saved) is public; the editor now opens with one line to type or speak a change.
- On hustonlogic.com every button's words and destination, every list's items and the Home card stack's words can be changed by tapping.
- hustonlogic.com keeps its own brand settings editable (not a fixed brand); Style changes show a warning that they change every page.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.
- Home's showcase shows the editor in two short edited videos, phone and computer, side by side in one sliding row, and three links that open the demo where each step starts.
- hustonlogic.com has a blog and six sample sites for made-up businesses at /demos (not indexed, nothing sent or charged), including a class-booking studio and a bakery; Insights is retired and its address goes to the blog.
- The voice guide now welcomes an exclamation point where the excitement is real: at most one per section, never two in a row.
- The hustonlogic.com blog has four posts: why customers choose before they call, what a website should cost, showing up in AI answers, and how to choose between a builder and a built site.

## Last run: the demo AI made ready (2026-12-20)

An autonomous live-site run, one pull request (#121, auto-merge queued). Opus led and reviewed; Haiku wrote the EDITING.md lines.
- `editor.editMode.tryIt.ai`: still off, `dailyAsks` 20, `visitorAsks` 3. Worst case at the caps: 620 asks a month, each at most about 12,000 input and 3,000 output tokens on Haiku 5.5 ($0.10 and $0.50 a million), so about $1.68 (the PR has the arithmetic).
- The demo's line with the AI on: a note in Grant's voice (three versions in the PR); used up or unreachable, it greys out and says so, and the sample asks still play (before, they existed only with the AI off). New spec `tests/a11y/try-it-ai-limit.spec.ts`.
- Safeguards tested: no Origin refused; rate limit, Turnstile and the meter all before the one AI call; nothing written.
- Reviews: code (fixed a strict-mode scope slip, a missing key now reads as unavailable, the line waits for its count), a11y (fixed focus loss and an announcement over the ask screen), security (nothing flagged).

| Measure | Value |
|---|---|
| Wall-clock time | about 1 hour 5 minutes of work (07:35 to 08:10 and 08:35 to 09:00 UTC; paused 25 minutes at Grant's ask) |
| Commits | 5 on the branch, plus one merge of `main` |
| Time in checks | about 22 minutes (3 builds, `check:fast`, `check` twice, about 330 local browser test runs) |
| Time waiting on CI | none in the run: auto-merge queued behind the required checks |
