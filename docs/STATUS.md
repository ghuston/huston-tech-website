# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-20 (the three-posts run; the photo run's pull request #108 is merged).

- **Live (merged as #106):** everything that was stacked in #95 to #102, as one pull request: the template's Edit mode builds 7 to 11 (still off here; try-it mode on), the Home showcase with two videos, the blog and its first post, four sample sites at `/demos`, the owner home, guide and note (off with the editor), prices on `/services`, `/insights` redirected to `/blog`. #95 to #102 and #105 are superseded by it.
- **The editor is on (19 December):** `editor.enabled` true with Grant's own values (GitHub App, two KV namespaces, the Access application, two owner emails); `/owner` and `/mcp` answer on the live site. Uploads, Edit mode and the ask box are still off. Two `a11y` failures came with it (20 December). (1) Cause: the build now writes the owner's guide (`/_owner/guide`), and no route list named it; fix: `noindexRoutes` lists it when the build has it, so it is scanned (clean) but never indexed. (2) The logo-then-name Style test (`edit-mode-style.spec.ts:272`, mobile) is not caused by the editor: it fails the same way on the photo PR (editor off). It passed in CI until about 00:20 UTC on 20 December and fails every run since, when the runners got faster; the CI snapshot shows the tap on "Use my business name instead" never reached its button (no save, no error). It never fails here (about 150 local runs; this machine is slower than CI). Likely cause, unproven: CI's newer Chrome reads the last two taps, both at the screen's centre well under 300 ms apart, as one double tap. Nothing changed for it yet.
- **CI:** the `a11y` suite runs in three shards behind the same required `a11y` check (Grant's "do the split", 19 December).
- **What is in the code and off:** the editor, uploads, collections and forms (since #73), Edit mode for the owner (tap to edit, the ask box), tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards and booking.
- **Process:** `docs/PROCESS.md` follows the template at 1296279 (rules 1 to 19; unchanged at 1b28293). Cloud runs: `docs/CLOUD-RUNS.md` (now says: run the build command Cloudflare really runs, `npm run build:launch`).
- **Photos:** none placed yet. Unsplash and Pexels refuse automated downloads with a browser check, so every photo slot still shows its placeholder: the sample sites their own drawings, and the blog post leaves the photo out. The open pull request from this run makes the pages look finished meanwhile (Needs Grant 14).
- **Blog:** four posts. The three from this run (what a website should cost, showing up when customers ask AI, Wix or Squarespace or a built site) are in the open pull request from this run; each figure is from a 2025 or 2026 source opened and read in the run. Six new photo slots, all empty (an empty slot shows nothing).
- **Stop queue:** the real editor and the real AI (accounts, secrets: Needs Grant 6). No dependency added.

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
   - 6.1 **GitHub App.** github.com, your picture, Settings, Developer settings, GitHub Apps, New GitHub App (on `ghuston`).
     Name `Huston Logic editor`, homepage `https://hustonlogic.com`, untick Webhook "Active". Repository permissions:
     Contents, Pull requests, Issues = Read and write; Checks, Metadata = Read-only; nothing else. "Only on this account".
     Create. Write down the **App ID** (top of the App page). Under Private keys press Generate: a `.pem` downloads.
     Install App, "Only select repositories", `huston-tech-website` only. **Installation id** = the number at the end of
     the installation settings URL. **Bot login** = `<slug>[bot]` (slug is in `github.com/apps/<slug>`).
   - 6.2 `npx wrangler secret put GITHUB_APP_PRIVATE_KEY < path/to/key.pem`, then delete the `.pem`. You see
     "Success! Uploaded secret". Production only.
   - 6.3 `npx wrangler kv namespace create OAUTH_KV` and `npx wrangler kv namespace create EDITOR_KV`. Each prints a
     32-character id: write both down (not secrets).
   - 6.4 **Cloudflare Access.** Dashboard, Zero Trust, Access, Applications, Add, Self-hosted. Name `Huston Logic owner`,
     domain `hustonlogic.com`, path `owner`. Login method One-time PIN. One Allow policy, Include = your email(s) only.
     Save, copy the **AUD tag**; the **team name** is the part before `.cloudflareaccess.com`. Do not protect `/mcp`,
     `/oauth` or `/.well-known`.
   - 6.5 *Optional, easier sign-in (the build 9 design; its "two decisions" section is not in this repo's EDITING.md, so
     check the screen names as you go).* In the same Access application set Session duration to 1 month (you then
     sign in about once a month). For a passkey: Zero Trust, Settings, Authentication, Login methods, add Google, and
     keep a passkey on that Google account; the owner list stays the gate. Skipping both costs only a code per visit.
   - 6.6 **Repo.** GitHub `ghuston/huston-tech-website`: Settings, General, turn on Allow auto-merge; Issues, Labels, New
     label `owner-request`; Watch, All activity.
   - 6.7 **Turn the editor on (PR).** Fill `editor` in `site.config.ts`: `ownerEmails`, `access.teamDomain`, `access.aud`,
     `github.owner` `ghuston`, `github.repo` `huston-tech-website`, `appId`, `installationId`, `botLogin`,
     `workersSubdomain` `granthuston7`, `kv.oauth`, `kv.editor` (`rateLimitId` is already `2103`); `enabled: true` last;
     `npm run sync:config`, `npm run check:config`, PR, merge. You see the production deploy go green.
   - 6.8 **Footer sign-in link (small PR after 6.7; it needs `enabled` first).** `editor.signInLink: true`,
     `npm run sync:config`, PR, merge. The footer then shows "Site owner? Sign in"; a preview never shows it.
   - 6.9 **Check the editor.** Open `https://hustonlogic.com/owner`, sign in with the emailed code, add the Claude
     connector `https://hustonlogic.com/mcp` (Settings, Connectors, Add custom connector), ask for one small text change
     and say yes, ask "is it live yet?"; `https://hustonlogic.com/site-version.json` should name the merge; try a preview
     and an undo; `https://hustonlogic.com/blocks` must be a 404.
   - 6.10 **Photos.** `npx wrangler r2 bucket create huston-site-uploads` (private);
     `npx wrangler r2 bucket lifecycle add huston-site-uploads expire-inbox --expire-days 31`; Cloudflare dashboard,
     Images: confirm it is available. `editor.uploads.bucket` `huston-site-uploads`, `enabled: true`, sync, check, PR,
     merge. From the phone at `/owner`: an iPhone portrait photo shows upright, a PDF downloads, a video is refused.
   - 6.11 **Edit mode (PR).** `editor.editMode.enabled: true`, `npm run check:config`, PR, merge.
   - 6.12 **The real AI.** Anthropic console, API keys: make a key in a workspace with a **monthly spend limit**.
     `npx wrangler secret put ANTHROPIC_API_KEY` and paste when asked (production only). `editor.editMode.ai.enabled:
     true` (defaults: Haiku reads, Sonnet plans, 100 asks a month, 30 a day), sync, check, PR, merge. The try-it demo's
     own AI (`TRY_IT_ANTHROPIC_API_KEY`) stays off until you decide on it and the privacy wording.
   - 6.13 **Sign in and test.** On your phone open `https://hustonlogic.com/owner` (or the footer link once 6.8 is
     live), then **Edit this site**; add it to your home screen from the tip shown. **Small ask:** tap the headline,
     Text, Rewrite it for me, type "make this shorter", Send: it says Done, marked unpublished; press Drop last ask.
     **Medium ask:** from the same screen type "Make the whole page friendlier": it shows "Here is what I think you
     want", then **Build** (5 credits); check the changes, then Undo; Publish only if you want it live. Credits show on
     `/owner`; the spend limit is the backstop.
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

14. **Photos, by hand in a browser (20 December):** this session's network now allows unsplash.com and pexels.com (a new
    personal environment, "huston-tech-website"), but both sites answer automated clients with a browser check, so nothing
    could be downloaded. Open `docs/demo-photos.md` (24 slots, 5 with no candidate yet). For each row: open the photo page,
    check Unsplash License (not Unsplash+), no face, no logo, no real business; download the largest size as the exact file
    name into the folder given. A Pexels photo is the fallback: add `"license": "Pexels License"` to the slot's `candidate`.
    Then `npm run place:photos`, update the header in `scripts/photo-list.mjs` and the note in
    `docs/stock-photos-approved.json` (both say no photo is placed), `npm run photos:list`, `npm run build`,
    `npm run demos:previews`, `npm run check`, look at /demos, the four sample sites and the blog post at phone and
    computer width, commit, PR. Or give a run an Unsplash API key (an account step) and it can do this through the
    official API.

15. **The ask line and videos (15 December):** copy to approve: the ask line's words (listed in #102), the showcase's
    `stillAlt` and `typedLabel`, and the videos' words in `src/content/showcase-script.json` (yours; this site types "For the
    busywork"). Decide: whether "Stuck? Send it to Grant." should name Huston Logic, as the button does. Privacy wording before
    Edit mode is on: spoken words go to the browser's maker (Google, Microsoft or Apple) unless the device does it. Phone check: #102.
16. **Template repo (huston-logic/site-template):** port the `/_owner/guide` fix to `src/lib/routes.ts` there (any site with the
    editor on fails without it). The Style test's fix goes to both repos once proven: let a run install CI's Chromium (build
    1255, cdn.playwright.dev) to reproduce it, or decide to change the test's last tap. It blocks `a11y` on every PR until then.
17. **The three new posts (20 December):** read them on the preview or live (copy is yours to approve). Place their six photos by hand: `docs/demo-photos.md`, rows `blog/quote-on-the-desk`, `checking-a-site-on-a-phone`, `asking-a-question`, `hours-on-the-door`, `two-paths-on-the-desk`, `sketching-the-pages` (no candidate yet: each row says what picture is wanted). Then `npm run place:photos` and a PR.
18. **First post's figures:** opened on 20 December, BrightLocal's Consumer Search Behavior page (the post's link) does not say 73% started on a phone, 19% on a computer, 72% look at three or fewer businesses, or the chart's 32/30/29%. The 72% sentence is on BrightLocal's `smb-report-confident-visibility` page (Small Business Marketing Report 2026). Decide whether to relink, replace or drop them (a change to copy, so yours).
19. **Template follow-up:** the shared link check (`src/blocks/validate.ts`, `buildPageIndex`) does not know post addresses, so a post cannot link to another post (`/blog/<slug>`). Change it in the template first, then port; then the new posts can link each other by title.

## For the master

- The site has two offers, Accelerated Websites and AI-Centric System Redesign (no Workflow Review, no Zoho specialty), and it shows prices: a website is $750 right now, plus hosting from $17 a month (Grant, 2026-12-14).
- hustonlogic.com form contacts go to the Pipeline app once the secret is set, with the Sheet as fallback.
- hustonlogic.com is built the template's way: pages are data files made of blocks, ready for owner editing by chat.
- The site editor, photo uploads, collections and owner-built forms are in place on hustonlogic.com but switched off.
- Try-it mode (anyone can try editing hustonlogic.com, nothing saved) is public; the editor now opens with one line to type or speak a change.
- On hustonlogic.com every button's words and destination, every list's items and the Home card stack's words can be changed by tapping.
- hustonlogic.com keeps its own brand settings editable (not a fixed brand); Style changes show a warning that they change every page.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.
- Home's showcase shows the editor in two short edited videos, phone and computer, side by side in one sliding row, and three links that open the demo where each step starts.
- hustonlogic.com has a blog with a first post, and four sample sites for made-up businesses at /demos (not indexed, nothing sent); Insights is retired and its address goes to the blog.
- The voice guide now welcomes an exclamation point where the excitement is real: at most one per section, never two in a row.
- The hustonlogic.com blog has four posts: why customers choose before they call, what a website should cost, showing up in AI answers, and how to choose between a builder and a built site.

## Last run: three blog posts (2026-12-20)

An autonomous process run (Opus lead and writer, Haiku docs), one pull request.
- **Research:** the session's network refused every source site; Grant allowed nine hosts on his Default environment (an approval card). Opened and read: Pew Research Center (July 2025), BrightLocal's Local Consumer Review Survey 2026, Consumer Search Behavior (2025), Local AI Visibility Study (September 2026) and Small Business Marketing Report 2026, Google's guide for site owners on AI features (updated 2 December 2026), and HTTP Archive's Web Almanac 2025 CMS chapter (January 2026). Not used: Clutch and GoodFirms (a bot check), BrightLocal's ChatGPT sources study (2024), Wix's and Squarespace's prices (served for another region, or mixed with a promotion).
- **Posts:** three, each with a figures block, one chart, bold key points, two empty photo slots and a 'Try this this week' ending. No AI app named; no price but the Websites page's.
- **Checks:** titles and descriptions unique on all 14 indexable pages, no vague link text; search checks D1 to D4 pass on a local build; axe clean on the five blog pages at 1280 and 375 (run with this machine's Chromium; the repo's Playwright wants a browser not installed here). Reviews: review-security clean; review-a11y and review-code raised the 'the blog' link text and one wording, both fixed.
- STATUS.md was 162 lines on main (check:process failed); the photo run's section moved to history unchanged.

| Measure | Value |
|---|---|
| Wall-clock time | about 25 minutes to the pull request |
| Commits | 4 |
| Time in checks | about 6 minutes (three check:fast 83 s each, four builds about 16 s, axe 30 s, check 108 s) |
| Time waiting on CI | in the pull request (auto-merge queued) |
