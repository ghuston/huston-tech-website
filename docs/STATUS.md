# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-13 (read from GitHub; cloud session).

- **Live:** hustonlogic.com serves `main` as of #90 (the launch gate fix); production deploys pass. Try-it mode is off on
  the live site (previews have it) until the new editor PR merges.
- **Open:** #92, the new editor: the site template's Edit mode builds 4, 5 and 6 (the tile sheet, files, list items, words
  in pictures), this site's own buttons, lists and card stack words made tappable, and try-it on. It holds all of #91,
  which is closed. Not queued for auto-merge: Grant looks at its preview on his iPhone first. Its `a11y` check ran into
  the suite's 10 minute cap on one CI worker (no test failed); CI now runs the suite on 2 workers (Grant, 2026-12-13).
- **What visitors get when #92 merges:** a "Try editing this site →" link on Home (under the two doors) and the demo at
  `?try-it` on any page. Everything else is pixel-identical to `main` (22 of 22 screens and the 404, at 390 and 1440).
- **What is in the code and off:** the editor, uploads, collections and forms (since #73), Edit mode for the owner (tap to
  edit, the ask box), tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards and booking.
- **Brand:** this site is not fixed-brand (`fixedBrand: false`), so Edit mode's Style tile offers brand and accent colors
  and the three fonts, with the every-page warning.
- **How the Worker is laid out:** this site's own contact form and forms route (`worker/site-contact.ts`, `site-forms.ts`)
  answer `/api/contact` and `/api/forms/<id>` as before; the template's Worker (`worker/contact.ts`) answers every other
  `/api` path, where everything is off (404). See AGENTS.md, `worker/`.
- **Process:** `docs/PROCESS.md` follows the template at 1296279 (rules 1 to 19; unchanged at 1b28293). Cloud runs:
  `docs/CLOUD-RUNS.md` (now says: run the build command Cloudflare really runs, `npm run build:launch`).
- **Stop queue:** the real editor on this site (accounts, secrets: Needs Grant 6 to 8). No dependency added or upgraded.

## Needs Grant

In order:

0. **Production deploy:** done (#90). Nothing to do.
1. **Look at #92 (the new editor) on your iPhone**, on its preview with `?try-it` (link in the PR and the run summary):
   the 12-step list in the run summary, then `docs/EDITING.md`, "Check it on a real phone" if you want the full 21.
   Then say merge: its merge makes try-it public on hustonlogic.com. WebKit could not be installed in the cloud, so
   `npm run test:sheet` on the Mac is the Safari-engine check (after `npx playwright install webkit`).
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
6. **Turn the site editor on** (template `docs/EDITING.md`, steps a to g; values go in `site.config.ts` `editor`, never
   in chat or a PR description):
   - a. GitHub App on the `ghuston` account (the repo is `ghuston/huston-tech-website`, not the `huston-logic` org):
     name `Huston Logic editor`, homepage `https://hustonlogic.com`, webhook off, permissions exactly as EDITING.md
     step a, "Only on this account", installed only on `huston-tech-website`. Note the App ID, installation id and
     bot login (`<app slug>[bot]`).
   - b. `npx wrangler secret put GITHUB_APP_PRIVATE_KEY < path/to/key.pem` (production only), then delete the file.
   - c. `npx wrangler kv namespace create OAUTH_KV` and `npx wrangler kv namespace create EDITOR_KV`.
   - d. Cloudflare Access, self-hosted app `Huston Logic owner`, domain `hustonlogic.com`, path `owner`, One-time PIN,
     one Allow policy with your owner email(s) only. Note the AUD tag and the team name. Do not protect `/mcp`,
     `/oauth` or `/.well-known`.
   - e. In `site.config.ts` `editor`: `ownerEmails`, `access.teamDomain`, `access.aud`, `github.owner` `"ghuston"`,
     `github.repo` `"huston-tech-website"`, `github.appId`, `github.installationId`, `github.botLogin`,
     `workersSubdomain` `"granthuston7"`, `kv.oauth`, `kv.editor`; `rateLimitId` is already `"2103"` (in
     `docs/HOSTING.md`). Then `enabled: true` last, `npm run sync:config`, commit, PR, merge.
   - f. GitHub repo settings: turn on Allow auto-merge; create the label `owner-request`; Watch → All activity.
   - g. Test: sign in at `https://hustonlogic.com/owner`, add the Claude connector `https://hustonlogic.com/mcp`, make
     one small change, ask "is it live yet?", check `https://hustonlogic.com/site-version.json` names the merge, try a
     preview and an undo, and check `https://hustonlogic.com/blocks` is a 404. Note the yes-to-live time.
7. **Turn uploads on** (after step 6; EDITING.md steps h to l): `npx wrangler r2 bucket create huston-site-uploads`
   (private); `npx wrangler r2 bucket lifecycle add huston-site-uploads expire-inbox --expire-days 31`; check Cloudflare
   Images is available; `site.config.ts` `editor.uploads`: `bucket` `"huston-site-uploads"`, then `enabled: true`,
   `npm run sync:config`, PR, merge; then from a phone at `/owner`: an iPhone photo shows upright, a PDF downloads, a
   video is refused.
8. **Edit mode for you** (after 6 and 7): `editor.editMode.enabled: true`, `check:config`, PR, merge, walk it on a phone
   (template `docs/EDITING.md`, "Edit mode"). The ask box later needs an Anthropic key with a spend limit
   (`ANTHROPIC_API_KEY`); the try-it demo ask its own (`TRY_IT_ANTHROPIC_API_KEY`) and privacy wording.
9. **Before the first owner-built form saves to the Sheet:** add tabs `Forms` and `Forms preview` to the contact Sheet,
   each with the header row `Received (UTC) | Form | Name | Email | Answers | Mode`. No new secret.
10. **Fill in `docs/VOICE-GUIDE.md`** (it still has the template's `[[...]]` items): the editor's AI reads it for new text.
11. **Decide** (none blocks a merge):
   - Wire the template's payments, booking, quote and visit routes into this site's Worker entry, if this site ever
     uses them (today they are 404s; their code and tests are in place).
   - Audit `/blocks` in Lighthouse the template's way (no SEO category)? It changes `lighthouserc.cjs` (no threshold).
   - Health words in owner-built forms only warn (template rule); AGENTS.md says never ask for health records. Refuse?
   - Each owner-built form gets its own rate-limit budget per visitor (template design). Keep, or one budget?
   - The template's example photos in the `/blocks` showcase clash with this site's green (production removes `/blocks`).
   - Turn the blog on: write `blog.json` (title, description, words), then I port `src/app/(site)/blog/`.
12. Still open from before: check the live Home and /systems against the Revision 8 mockups; read the copy listed under
    "Copy written without verbatim Rev 8 text" in `docs/history/STATUS-history.md`; decide on the three review agents'
    wording ("the Huston Tech site").

## For the master

- This repo now follows the site template's docs/PROCESS.md.
- The site has two offers: Accelerated Websites and AI-Centric System Redesign (no Workflow Review, no Zoho specialty).
- No price, rate or dollar amount appears anywhere on the site; prices are discussed in person.
- hustonlogic.com form contacts go to the Pipeline app once the secret is set, with the Sheet as fallback.
- hustonlogic.com is built the template's way: pages are data files made of blocks, ready for owner editing by chat.
- The site editor, photo uploads, collections and owner-built forms are in place on hustonlogic.com but switched off.
- hustonlogic.com has no blog yet; turning one on needs real words for the blog page first.
- Try-it mode (anyone can try editing hustonlogic.com, nothing saved) goes public with the new editor, after Grant's phone check.
- On hustonlogic.com every button's words and destination, every list's items and the Home card stack's words can be changed by tapping.
- hustonlogic.com keeps its own brand settings editable (not a fixed brand); Style changes show a warning that they change every page.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.

## Last run: Edit mode build 6 (the tile sheet) on hustonlogic.com (2026-12-13)

Cloud process run. Opus planned, ported, built and reviewed in one session (no implementer subagents: the port and the
block changes touched the same files); three review agents. #92 holds #91 and ports template 185716d..1b28293 (#71, #72,
#73); #91 is closed. Not queued for auto-merge (Grant's phone check first).
- Port: per-file three-way merge. This site's launch gate (#90) kept, plus the template's stricter checks (comments, every
  booking/gift card/stuck-payment file, `site.config.ts` values). Worker and build tests use this site's pictures, Home's
  `line1` and its brand colors; the template's tile specs use this site's pages (footer email, the nine-question FAQ).
- This site's blocks: call buttons are button fields with `@booking` (one booking setting, rendered the same); five more
  links became button fields; four bullet lists hold items; the email in What happens next and the privacy statement is the
  business email (every-page line); the Home card stack's 16 words are fields. Kept, with reasons in #92: Services' "Start
  a website" (its address carries the form topic), "Pick a time", the section-nav targets, header and footer links.
- `report:fixed-images`: no images; 36 testimonial lines (must stay verbatim) and the spam-trap label stay fixed.
- Found and fixed: a list item in a `<ul>` could not be taken out (its strip's shadow root sat on an `<li>`); the sheet
  offered a destination the Worker would refuse; review findings (unhide only inside a labelled picture, a textbox role for
  bold words, a drawn link must be a site page or `https://`). Removing a section another page links to is refused now.
- Proof: production `build:launch` passes; with try-it off 22/22 screens and the 404 identical to `main`, with it on only
  Home's link; the a11y suite (368 passed) and `npm run check` here; Chromium at 390; WebKit could not be installed.

| Measure | Value |
|---|---|
| Wall-clock time | about 1 hour 15 minutes to the PR (03:41 to 04:40 UTC), plus CI |
| Commits | 5 on #92 after #91's 15 (port, blocks, specs, review fixes, this STATUS) |
| Time in checks | about 40 minutes (`check:fast` 6 times, `check` once, 9 builds incl. 3 production, the a11y suite 3 full runs plus 6 targeted, two screenshot gates) |
| Time waiting on CI | about 40 minutes over three `a11y` runs that stopped at the 10 minute cap (04:39 to 05:18 UTC) |

Follow-up (05:57 UTC on): the `a11y` failures were the suite's 10 minute `globalTimeout` on one CI worker, not a test:
three runs stopped at 318, 276 and 271 passed with none failing. Unchanged specs ran 17 to 34% slower per test than on
#91's run, and build 6 adds about 60 tests. Grant chose 2 CI workers (`playwright.config.ts`); the cap and every test
and assertion are unchanged. The suite as CI runs it (`CI=1`, 2 workers) passed here: 368 passed, 56 skipped, 5.3 minutes.
`npm run build:launch` passed again.
