# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-13 (read from GitHub; cloud session, the dependency alerts run).

- **Live:** hustonlogic.com serves `main` as of #92 (the new editor, merged 2026-12-13 08:45 UTC; the production deploy
  passed). Visitors get the "Try editing this site →" link on Home and the try-it demo at `?try-it` on any page.
- **`main`'s own `a11y` run after #92 failed on one test** (367 passed): a timing race in the test, not a site fault. See
  Needs Grant 0. The deploy does not wait on it.
- **Open:** the dependency alerts PR (see Last run): clears 2 of the 3 Dependabot alerts; nothing a visitor sees changes.
- **Dependabot alerts:** 1 left open (glob, moderate, Lighthouse test tool only), queued as Needs Grant 1.
- **What is in the code and off:** the editor, uploads, collections and forms (since #73), Edit mode for the owner (tap to
  edit, the ask box), tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards and booking.
- **Brand:** this site is not fixed-brand (`fixedBrand: false`), so Edit mode's Style tile offers brand and accent colors
  and the three fonts, with the every-page warning.
- **How the Worker is laid out:** this site's own contact form and forms route (`worker/site-contact.ts`, `site-forms.ts`)
  answer `/api/contact` and `/api/forms/<id>` as before; the template's Worker (`worker/contact.ts`) answers every other
  `/api` path, where everything is off (404). See AGENTS.md, `worker/`.
- **Process:** `docs/PROCESS.md` follows the template at 1296279 (rules 1 to 19; unchanged at 1b28293). Cloud runs:
  `docs/CLOUD-RUNS.md` (now says: run the build command Cloudflare really runs, `npm run build:launch`).
- **Stop queue:** the real editor on this site (accounts, secrets: Needs Grant 6 to 8). Dependency changes: the lint-only
  `minimatch` override moved from 11.0.1 to 11.0.10 (dependency alerts PR). Nothing added.

## Needs Grant

In order:

0. **Nothing for you; next run: the `a11y` race on `main`.** `tests/a11y/edit-docs.spec.ts` "the footer email is edited
   where it shows…" failed once on `main` after #92 (passed on #92's own run): `axeAtTop` calls `window.scrollTo(0, 0)`,
   the page has `scroll-behavior: smooth` (`src/app/hl.css`), so axe can run mid-scroll and see a footer link under the
   sticky header (`target-size`). Fix in its own PR: scroll with `behavior: "instant"` (or wait for `scrollY` 0) before
   the scan. No check is loosened. Until then a red `a11y` from this test is re-run, not ignored.
1. **Dependency follow-ups (a run can do both; tell me if you would rather decide):**
   - **glob alert (moderate):** `glob` 7.2.3 sits under `rimraf` 3 under `chrome-launcher` 0.13.4 under `@lhci/cli`
     0.16.1 (the Lighthouse test tool). The only fix is `@lhci/cli` 0.17.0 (published 2026-12-09): a 0.x minor jump,
     which npm treats as a major, and it also moves Lighthouse 13.6 to 13.8 and `chrome-launcher` 0.13 to 1.2, so the
     required `lighthouse` check measures with a newer Lighthouse. Not taken. Earliest under the 7-day rule:
     2026-12-16; then a PR with all checks, watching the Lighthouse scores. Risk meanwhile: none for visitors; it runs
     only in the CI `lighthouse` job, where `rimraf` deletes a temp Chrome folder by a plain path (no `ignore`, no
     braces), so the faulty code path is not reached.
   - **ws (high, not a Dependabot alert yet; `npm audit` shows it):** `ws` 8.21.0 under `miniflare` under `wrangler`
     4.170.0 (local Worker dev and the deploy tool). `wrangler` 4.171.0 (2026-12-03, minor) brings `ws` 8.23.1. A small
     PR of its own, since it changes the tool Cloudflare deploys with. Not reachable by visitors: no WebSocket server
     runs in production.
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
- Try-it mode (anyone can try editing hustonlogic.com, nothing saved) is public on hustonlogic.com.
- On hustonlogic.com every button's words and destination, every list's items and the Home card stack's words can be changed by tapping.
- hustonlogic.com keeps its own brand settings editable (not a fixed brand); Style changes show a warning that they change every page.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.


## Last run: Dependabot alerts (2026-12-13)

Cloud process run, Opus in one session (a two-file change; three review agents, no findings). Alerts read from
Dependabot (3 open: #2, #5, #9) and checked with `npm audit`, which also shows `ws` under `wrangler` (high), not yet an
alert (Needs Grant 1). #92 had already merged before this run started.

| Alert | Package, here → fixed | How it gets in | Runs | Reachable? | Result |
|---|---|---|---|---|---|
| #2 high, GHSA-cf2h-pxjq-68xw | `minimatch` 11.0.1 → 11.0.7 | this repo's own `overrides` pin under `@typescript-eslint/typescript-estree` (ESLint) | lint only | No: only `allowDefaultProject` patterns from repo config, never visitor input | fixed: 11.0.10 |
| #5 moderate, GHSA-c859-jr93-m5j4 | `minimatch` 11.0.1 → 11.0.8 | same pin | lint only | No: `escape()` is never called | fixed: 11.0.10 |
| #9 moderate, GHSA-c6wh-w8c3-cv3g | `glob` 7.2.3 → 14.0.6 | `@lhci/cli` → `chrome-launcher` → `rimraf` 3 | CI `lighthouse` job | No: no `ignore` option, plain temp path | queued (Needs Grant 1) |

- Why 11.0.10 and not 11.0.8: 11.0.8 is inside a low advisory (GHSA-3924-r96c-gp9w, 11.0.6 to 11.0.9). 11.0.10
  (2026-11-30) is the smallest version past all three, and `@isaacs/nonrecursive-glob-match` moves to 1.1.0 (2026-11-05),
  which it requires. The override stays: `typescript-estree` asks for `^10.2.2`, and 10.x is inside #5's range.
- Lockfile written with npm 10.9.9; the `libc` fields of the last npm 12 write are kept, so the diff is only the fix.
- Proof: `npm run check:fast` and `npm run check` pass; `WORKERS_CI=1 WORKERS_CI_BRANCH=main npm run build:launch` (the
  Cloudflare production build) passes; every file in the production `out/` (170) and the CI build (541) is identical
  to `main`'s after removing per-build ids; 22 of 22 screens and the 404 pixel-identical at 390 and 1440.

| Measure | Value |
|---|---|
| Wall-clock time | about 25 minutes to the PR (08:47 to about 09:10 UTC), plus CI |
| Commits | 2 (the fix, this STATUS) |
| Time in checks | about 12 minutes (`check:fast` twice, `check` once, 4 builds incl. 2 production, the screenshot gate) |
| Time waiting on CI | in the run summary |
