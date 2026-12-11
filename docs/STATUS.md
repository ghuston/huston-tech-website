# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-11 (read from GitHub; cloud session).

- **Live:** hustonlogic.com still serves the deploy from #85. **Production deploys have failed since #86** (the #86, #88
  and #87 merge commits, the last at 18:54 UTC on 2026-12-11). Cause, from the Cloudflare build log: Workers Builds runs
  `npm run build:launch` on `main` (not `npm run build`, as this page said), and its launch gate failed on 11 items in
  `src/content/booking.json` and `gift-cards.json`, features that are off here. The fix (the gate skips content of a
  feature that is off and no longer reads the JSON opening hours `[["09:00", "17:00"]]` as a placeholder) is in the PR
  "fix: the launch gate skips features that are off"; its merge is the first deploy since #85.
- **Merged since the last update:** Dependabot and dependency PRs #75, #79, #80, #82, #83, #84, #85 (#76, #78 and #81 were
  closed, replaced by #80, #79 and #82).
- **Last run (all merged):** #86 (04:14 UTC) brings the site up to the site template's `main` (1296279, 2026-12-11) with
  every new feature off, pixel-identical to the old `main`. #88 (04:37 UTC) steadies a flaky try-it test. #87 (Grant merged
  it at 18:52 UTC) turns try-it mode on and adds a "Try editing this site" link on Home. Try-it is now off on the live site
  again (previews keep it) until the new editor (template Edit mode builds 4 and 5) is in; the link shows only in a build
  that carries try-it mode. **Open:** the launch gate fix, then the new editor PR.
- **What is in the code and off:** the editor, uploads, collections and forms (since #73), and now Edit mode (tap to edit,
  the ask box, try-it mode), tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards and booking.
- **How the Worker is laid out:** this site's own contact form and forms route (`worker/site-contact.ts`, `site-forms.ts`)
  answer `/api/contact` and `/api/forms/<id>` as before; the template's Worker (`worker/contact.ts`) answers every other
  `/api` path, where everything is off (404). See AGENTS.md, `worker/`.
- **Process:** `docs/PROCESS.md` follows the template at 1296279 (rules 1 to 19). Cloud runs: `docs/CLOUD-RUNS.md`.
- **Stop queue:** empty. No dependency added or upgraded in this run.

## Needs Grant

In order:

0. **Production deploy:** fixed in code (the launch gate, see Current state); nothing to do in the dashboard. If the
   deploy after that merge fails, open its build log in Cloudflare (Workers & Pages, `huston-site`, Deployments).
1. **The new editor PR** (template Edit mode builds 4 and 5, try-it back on): look at its preview on your phone (open
   Home, tap "Try editing this site", change a headline, Reset, Exit), then say merge. Its merge makes try-it public.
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
- The site has two offers: Accelerated Websites and AI-Centric System Redesign. The Workflow Review and the Zoho
  specialty are no longer offers.
- No price, rate or dollar amount appears anywhere on the site; prices are discussed in person.
- hustonlogic.com form contacts go to the Pipeline app once the secret is set, with the Sheet as fallback.
- Site wording describes managed hosting.
- hustonlogic.com is built the template's way: pages are data files made of blocks, ready for owner editing by chat.
- The site editor, photo uploads, collections and owner-built forms are in place on hustonlogic.com but switched off.
- hustonlogic.com has no blog yet; turning one on needs real words for the blog page first.
- hustonlogic.com now matches the site template: Edit mode, tracking, catalog, payments and booking are in, all off.
- Try-it mode (anyone can try editing hustonlogic.com, nothing saved) goes public with the new editor, after Grant's look on a phone.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.

## Last run: catch-up to the site template, and try-it mode (2026-12-11)

Cloud live-site run (Opus planned, merged and reviewed; one Sonnet implementer marked the site's blocks). #86 ports
template 8c49fcd..1296279 with everything off (merged, every check green); #87 turns try-it on (Grant merged it at 18:52
UTC); #88 fixed a flaky try-it test that failed on `main` after #86 (merged). Production deploys failed since #86 (see Current state).
- Port: per-file three-way merge; this site's contact form and forms route kept, renamed `site-*.ts`, beside the
  template's Worker; lead-source capture and the homepage `sameAs` left out; the quote form refused by the forms route.
- Found in the port: this site's 28 blocks had no Edit mode marks, so Edit mode and try-it had nothing to edit here.
  They are marked now (`editInPlace: false` for text that is not words on the page).
- Proof: production `out/` of `main` and #86, 22 of 22 screens and the 404 identical at 390 and 1440; no Edit mode
  file, marker or loader in production; `npm run check` green; the a11y suite run here with Chrome.
- Reviews: review-code, review-a11y, review-security: nothing blocking; two code notes left (listed in #86).

| Measure | Value |
|---|---|
| Wall-clock time | about 1 hour 55 minutes (02:51 to 04:45 UTC) |
| Commits | 10 (#86: 5, squashed; #87: 3 with a merge of `main`; #88: 1; plus this STATUS commit) |
| Time in checks | about 55 minutes (`check:fast` 10 times, `check` 3 times, 8 builds, 3 screenshot gates, a11y suite 3 full runs plus targeted reruns) |
| Time waiting on CI | about 30 minutes (#86: 04:04 to 04:14; #88: 04:28 to 04:38; #87: 04:41 to 04:52 on its last push; Grant merged it at 18:52) |
