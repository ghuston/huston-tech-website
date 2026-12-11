# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-11 (read from GitHub; cloud session).

- **Live:** hustonlogic.com deploys again. #90 fixed the launch gate that stopped every production build since #86 (Workers
  Builds runs `npm run build:launch` on `main`); its merge commit's production build passed at 20:33 UTC on 2026-12-11, so
  everything merged since #85 is live. Try-it mode is off on the live site (previews have it) until the new editor PR merges.
- **Merged on 2026-12-11:** #86 (catch-up to the site template, everything off), #88 (a flaky try-it test), #87 (try-it mode
  and Home's "Try editing this site" link), #89 (docs: auto-merge), #90 (the launch gate fix; try-it off on the live site).
- **Open:** #91, the new editor (template Edit mode builds 4 and 5, this site's pictures as fields, try-it back on). Not queued
  for auto-merge: Grant looks at its preview on his phone first.
- **What is in the code and off:** the editor, uploads, collections and forms (since #73), and now Edit mode (tap to edit,
  the ask box, try-it mode), tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards and booking.
- **How the Worker is laid out:** this site's own contact form and forms route (`worker/site-contact.ts`, `site-forms.ts`)
  answer `/api/contact` and `/api/forms/<id>` as before; the template's Worker (`worker/contact.ts`) answers every other
  `/api` path, where everything is off (404). See AGENTS.md, `worker/`.
- **Process:** `docs/PROCESS.md` follows the template at 1296279 (rules 1 to 19; unchanged at 185716d). Cloud runs: `docs/CLOUD-RUNS.md`.
- **Stop queue:** empty. No dependency added or upgraded in this run.

## Needs Grant

In order:

0. **Production deploy:** done (#90). Nothing to do.
1. **Look at #91 (the new editor) on your iPhone** (the preview link is in the PR and the run summary), with the checklist
   from `docs/EDITING.md`, "Check it on a real phone" (steps 1 to 15, address bar at the bottom, then at the top). Then
   say merge: its merge makes try-it public on hustonlogic.com.
2. **Decide: lead-source capture.** The template sets a first-party cookie with where a visitor came from (ad, referrer)
   and adds it to every lead. It is left out here (no script, `/api/visit` is a 404). Turning it on needs privacy page
   wording, then a small PR (the root layout and `worker/api.ts`).
3. **Decide: `sameAs` in the homepage JSON-LD.** The template's search basics publish the social links (your LinkedIn)
   as the Organization's `sameAs`; AGENTS.md says no social profiles until confirmed, so the site's JSON-LD is unchanged.
4. **Launch gate:** production builds run `npm run build:launch`. The 6 placeholders in `src/content/booking.json` and
   `gift-cards.json` are skipped while booking and payments are off; turning either on needs them written first.
   Pass the same fix to the site template (its check has both faults; the line is in the run summary).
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
- Site wording describes managed hosting.
- hustonlogic.com is built the template's way: pages are data files made of blocks, ready for owner editing by chat.
- The site editor, photo uploads, collections and owner-built forms are in place on hustonlogic.com but switched off.
- hustonlogic.com has no blog yet; turning one on needs real words for the blog page first.
- hustonlogic.com now matches the site template: Edit mode, tracking, catalog, payments and booking are in, all off.
- Try-it mode (anyone can try editing hustonlogic.com, nothing saved) goes public with the new editor, after Grant's phone check.
- In Edit mode the owner can change the site's photo and screenshots; decorations stay as designed.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.

## Last run: launch gate fix, then the new editor (2026-12-11)

Cloud live-site run. Opus planned, ported, merged and reviewed; two Sonnet implementers in worktrees (pictures as fields;
the browser specs). #90 fixed the production deploy (merged, deploy green). #91 ports template
1296279..185716d (#67 documents, #68 sections and new pages, #69 the tap sheet, suggestions, `report:fixed-images`).
- Kept from #86: no lead-source cookie, no `sameAs`, this site's contact form code. Found in the port: the template's new
  browser-file check caught `site.config.ts` in the contact form's chunk (through `fw()`); the framework steps moved to
  the import-free `src/content/framework-steps.ts`.
- Blocks: `notInPicker` on 8 page-bound sections; owner words for 8 section names; the tap sheet names an SVG,
  `role="img"` or `aria-hidden` decoration "This picture" with its reason (the template knew only `<img>`).
- Pictures (`npm run report:fixed-images`, all 16 now fields; tap any other drawing and the sheet says it is part of
  the design):

| Block (page) | Picture | Now |
|---|---|---|
| about-intro (/about), home-about (/) | headshot `/images/grant-huston.webp` | field `/photo` |
| case-studies (/past-work) | screenshots `/images/work/systems-1` to `-4` | fields `/studies/N/screenshots/N` |
| home-proof (/) | teaser screenshots `systems-1`, `systems-3` | fields `/teasers/N/image` |
| home-installing (/), systems-demo (/systems) | app phone screens `/images/work/pipeline-*` | fields `/screens/N/image` |
| home-hero (/) | the card stack (`role="img"`) | decoration: "This picture is part of the section's design" |
| page-hero, about rings, art-section, services, contact | logo ring, line drawings, icons, glows | decoration, same reason |

- Proof: production `out/` of `main` and the branch with try-it off: visible HTML of all 13 pages identical, 22 of 22
  screens and the 404 identical at 390 and 1440. With try-it on: only Home differs, by the "Try editing this site" link.
  `npm run build:launch` passes. a11y suite and the sheet specs at 390 (Chromium; WebKit is not installed here) pass.
- Reviews: review-code, review-a11y, review-security; fixed: the decoration tap never names a control, a section's own
  root is never "a picture", stable phone-screen keys, AVIF kept on every build. Template follow-ups listed in the PR.

| Measure | Value |
|---|---|
| Wall-clock time | about 2 hours 20 minutes (20:12 to about 22:30 UTC) |
| Commits | #90: 3 (squashed); #91: 15, including 3 merges (`main`, the two implementers' branches) and this STATUS commit |
| Time in checks | about 75 minutes (`check:fast` about 12 times, `check` 4 times, 14 builds, 5 screenshot gates, the a11y suite 4 full runs plus targeted reruns) |
| Time waiting on CI | about 20 minutes (#90: 20:24 to 20:31; #91: 22:05 to about 22:20) |
