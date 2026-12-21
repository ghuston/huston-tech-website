# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-21 (three runs: the editor call budget port and the try-it demo's AI, each auto-merge queued; then the Home direction A run on the refresh pull request #125, which Grant approved and queued for auto-merge; see Last run).

- **Live (merged as #106):** everything that was stacked in #95 to #102, as one pull request: the template's Edit mode builds 7 to 11 (still off here; try-it mode on), the Home showcase with two videos, the blog and
  its first post, four sample sites at `/demos`, the owner home, guide and note (off with the editor), prices on
  `/services`, `/insights` redirected to `/blog`. #95 to #102 and #105 are superseded by it.
- **The editor is on (19 December):** `editor.enabled` true with Grant's own values (GitHub App, two KV namespaces, the Access application, two owner emails); `/owner` and `/mcp` answer on the live site. Uploads, Edit mode and the ask box went on the same
  day (AGENTS.md). Every AI ask then failed with "could not be reached": one ask made about 220 outgoing calls (Workers Free allows 50
  per request). The call budget port brings it to 16 (worst editor route on this site: 16), measured on this site's real files.
  The two `a11y` failures of 20 December: the `/_owner/guide` route is fixed; the Style test is item 16 (details in history).
- **CI:** the `a11y` suite runs in three shards behind the same required `a11y` check (Grant's "do the split", 19 December).
- **What is in the code and off:** owner-built forms, tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards, booking, big asks and the try-it demo's own AI.
- **Process:** `docs/PROCESS.md` follows the template at 1296279 (rules 1 to 19; unchanged at 1b28293). Cloud runs: `docs/CLOUD-RUNS.md` (now says: run the build command Cloudflare really runs, `npm run build:launch`).
- **Photos:** all 42 slots are placed (30 on 2026-12-19, the two newer sample sites' 12 on 2026-12-20), each checked on its Unsplash page in Grant's browser: free under the Unsplash License. Sources and photographers: `docs/photo-log.md`. A new slot needs the same pass (the place-site-photos skill, in a chat at Grant's Mac).
- **Blog:** four posts. The three from this run (what a website should cost, showing up when customers ask AI, Wix or Squarespace or a built site) are live (#110, copy approved by Grant for now); each figure is from a 2025 or 2026 source opened and read in the run. Six new photo slots, all empty (an empty slot shows nothing).
- **The refresh (#125, approved by Grant, auto-merge queued):** two offers (Websites you can change yourself; Business apps set up for you), Huston Logic as two people with real photos, `/systems` now `/business-apps` (redirect), a new header menu. Home is direction A ("Try it here", Grant's pick over the judge's C): the drawn phone in the first screen takes typing, and C's two-portrait introduction sits after the two offers. Rules in AGENTS.md updated. Judge's write-up and Grant's decision: `docs/superpowers/specs/2026-12-20-home-directions-judgement.md`.
- **Stop queue:** the demo AI's account, key and switch (Needs Grant 6.14) and its privacy sentence; nothing new from the port. Needs Grant 6 holds the earlier steps.
- **Queued, not fixed (template first):** a publish makes one more GitHub call for each uploaded photo it places (3 photos: 16 calls, the worst route). More than 12 photos in one publish would pass the 25-call budget, and more than 37 the Free plan's 50.

## Needs Grant

In order:

- **A. Test one AI ask on your phone** once the call budget pull request is merged (wait about 3 minutes for Cloudflare): open
    `https://hustonlogic.com/owner`, sign in, **Edit this site**, tap the Home headline, **Text**, type "make this shorter" in the
    ask line, **Send**. Expect new words marked unpublished, then tap **Undo**. If it says "could not be reached": Cloudflare,
    Workers & Pages, `huston-site`, Logs (Live), ask again, send Claude the `ask_no_answer` or `github_error` line (`reason`).
- **B. Decide: Workers Paid ($5 a month for the account; docs/HOSTING.md, "Workers plan"), recommended.** An ask now fits the Free
    plan's 50-call limit (16), but Free's CPU time and 1,000 KV writes a day are not measured here. Cloudflare dashboard, Billing.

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

15. **The ask line and videos (15 December):** moved unchanged to `docs/history/STATUS-history.md` (copy still yours to approve).
16. **Template repo (huston-logic/site-template):** port the `/_owner/guide` fix to `src/lib/routes.ts` there (any site with the
    editor on fails without it), and the catalog and gift card waits (#112, #109). The Style test (`edit-mode-style.spec.ts:272`,
    mobile) is still flaky on CI and unfixed. Tried on 20 December with CI's Chromium 1255 installed: 20 of 20 local passes; ruled
    out a double tap (the last two taps are 180 px apart) and a late save redrawing the reopened Logo screen; a late logo preview
    pushing the button was not confirmed. CI now keeps a trace of a failing test (#116): read the next failure's from the a11y
    report. Re-run once.

19. **Template follow-up:** the shared link check (`src/blocks/validate.ts`, `buildPageIndex`) does not know post addresses, so a post cannot link to another post (`/blog/<slug>`). Change it in the template first, then port; then the new posts can link each other by title.
20. **Optional, Harbor & Oak sample:** its hero headline fades in from invisible, so local Lighthouse scores its performance 0.84 (the page is not in the CI audit). The bakery had the same and now rises without fading (1.00); the same small CSS change would fix it.

## Needs Grant: the refresh pull request

R1. **Read and approve the copy** listed page by page in the PR (it changes the meaning of copy, so it waits for you). New in this run: the typing field's name for screen readers, "Type a new line for Corner Loaf's page".
R2. **Decide:** the client quotes stay a swipe row on phones; the blog rows keep dates and summaries; Home's blog section has no "Read the blog" link (A's words; adding it back also needs the blog page in the a11y test rig, `pageFiles` in `tests/a11y/edit-sheet-support.ts`); A's desktop headline runs to four lines.
R3. **Words outside the deck that still say one person or the old offers:** How I work's "Site Care ... care plan" paragraph (`how-i-work.json:89`), "I design every page..." in two blog posts, and the Websites page's client quote, which has no "Custom systems" label.
R4. **Done:** Business apps "Past work" now reads "Two custom systems projects."; the former-agency clause is gone from "What I set up". Past work and About still describe the agency work (unchanged, as on the live site): say if those should change too.
R5. **Photo slot waiting:** `websites/phone-at-the-counter` (1600 x 1200, a hand holding a phone at a shop counter, no face). It is off the page until placed; add `photoSlot` back to the care section of `services.json` then. **Photos that would help (R6):** each of you at work (at a laptop, on a call, a client's site on a phone), and one of Anaise designing.

## For the master

- The site's two offers are Websites you can change yourself and Business apps set up for you (Zoho CRM and the apps around it; Pipeline is one item); a website is $750 right now, plus hosting from $17 a month.
- Huston Logic is presented as two people, Grant and Anaise Huston; Anaise does design, ads and quality checks.
- The new Home leads with the editor: a drawn phone visitors can type into, then the editor videos, the two offers, the sample sites and the two of us.
- hustonlogic.com form contacts go to the Pipeline app once the secret is set, with the Sheet as fallback.
- hustonlogic.com is built the template's way: pages are data files made of blocks, ready for owner editing by chat.
- The site editor, photo uploads, Edit mode and its ask box are on for hustonlogic.com; one ask now makes 16 outgoing calls instead of about 220, under the Workers Free plan's 50-call limit (Paid still recommended), and every failure says why in the log. The try-it demo's own AI is ready but off: 20 asks a day, 3 per visitor, at most about $1.70 a month at those caps.
- Try-it mode (anyone can try editing hustonlogic.com, nothing saved) is public; the editor now opens with one line to type or speak a change.
- On hustonlogic.com every button's words and destination, every list's items and the Home card stack's words can be changed by tapping.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.
- Home's showcase shows the editor in two short edited videos, phone and computer, side by side in one sliding row, and three links that open the demo where each step starts.
- hustonlogic.com has a blog and six sample sites for made-up businesses at /demos (not indexed, nothing sent or charged), including a class-booking studio and a bakery; Insights is retired and its address goes to the blog.
- The hustonlogic.com blog has four posts: why customers choose before they call, what a website should cost, showing up in AI answers, and how to choose between a builder and a built site.

## Last run: Home direction A on the refresh pull request (2026-12-21)

An autonomous live-site change on #125 (no new pull request; `main` merged in; Grant approved it and auto-merge was queued). Opus led, built and reviewed.
- Home: direction A's hero, words and order; C's two portraits in A's "two of us" place; B's before-and-after on Websites only.
  The drawn phone's field takes typing (`TryToy`, spec `home-try-toy.spec.ts`); two Business apps copy fixes; videos re-recorded.
- a11y causes: (1) a Home link to `/blog`, which the test rig's site lacks, failed every Home save there; (2) the specs' headline
  was a heading shared with Websites. They now edit Home's first unshared heading; samples are checked on theirs. Local: 718 passed. One review (code, a11y, security, design): two small fixes.

| Measure | Value |
|---|---|
| Wall-clock time | about 3 hours |
| Commits | 3 |
| Time in checks | about 1 hour (three local a11y runs of 13 minutes, builds, check:fast) |
| Time waiting on CI | in the pull request |
