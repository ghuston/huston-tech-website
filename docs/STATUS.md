# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-07 (read from GitHub and the live site; nothing built).

- **Merged and live:** Revision 8, the website process port (#69), the hosting wording (#70), the form-to-app hand-off
  (#71), the catch-up to the site template (#73) and the owner batch (#74), the last two on 2026-11-26. Merging into
  `main` deploys through Cloudflare Workers Builds.
- **Since the catch-up:** the site follows the site template as it was at 8c49fcd: pages are data files built from blocks,
  testimonials, business details and brand are data files, and the site editor, uploads, collections and forms are in
  the code, all switched off. Every page was pixel-identical to the old main at 390 and 1440 wide.
- **Process:** `docs/PROCESS.md` follows the template at 8c49fcd (rules 1 to 17); the template now has rules 18 and 19. The
  owner batch is installed: the pre-commit hook runs `check:fast` and a pre-push hook runs the full check.
- **Open:** Dependabot #75 and #76. The last CI run on `main` (the #74 merge, 2026-11-26) is red: `lighthouse` stopped on
  `NO_NAVSTART`, a trace-recording error, not a score. Workers Builds deployed that commit.
- **Stop queue:** empty.
  **Flagged dependency:** `@cloudflare/workers-oauth-provider` 1.2.4 (exact; published 2026-10-22; no dependencies of
  its own), used only by `worker/index.ts` for the editor's sign-in.

## Needs Grant

In order:

0. **Re-run the failed `lighthouse` job on `main`** (Actions, the 2026-11-26 run of the #74 merge, "Re-run failed jobs"). If it
   fails again, find the cause; never lower a threshold.
1. **Done 2026-11-26:** the catch-up PR merged (#73).
2. **Done 2026-11-26:** the owner batch merged (#74).
3. **If not done yet:** make one random value (`openssl rand -base64 32`) and set it as `INTAKE_SECRET` in this repo
   (`npx wrangler secret put INTAKE_SECRET`) and in your Pipeline copy
   (`npx wrangler secret put INTAKE_SECRET -c .copies/<your-copy>/wrangler.jsonc`), send one real test through
   hustonlogic.com/contact (the email should say "Saved to: the Pipeline app"), then ask me to make it required.
4. **Turn the site editor on** (template `docs/EDITING.md`, steps a to g; values go in `site.config.ts` `editor`, never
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
5. **Turn uploads on** (after step 4; EDITING.md steps h to l):
   - h. `npx wrangler r2 bucket create huston-site-uploads` (private, no public access, no custom domain).
   - i. `npx wrangler r2 bucket lifecycle add huston-site-uploads expire-inbox --expire-days 31`.
   - j. Check Cloudflare Images is available on the account (Free plan is enough).
   - k. `site.config.ts` `editor.uploads`: `bucket` `"huston-site-uploads"`, then `enabled: true`; `npm run sync:config`,
     commit, PR, merge.
   - l. From a phone at `https://hustonlogic.com/owner`: an iPhone photo shows upright, a PDF downloads, a video is
     refused, a gallery from the uploads publishes upright.
6. **Before the first owner-built form saves to the Sheet:** add tabs `Forms` and `Forms preview` to the contact Sheet,
   each with the header row `Received (UTC) | Form | Name | Email | Answers | Mode`. No new secret.
7. **Decide** (none blocks the merge):
   - Audit `/blocks` in Lighthouse the template's way (no SEO category)? With gzip it scored 1.0 performance and 1.0
     accessibility locally. It changes `lighthouserc.cjs` (no threshold change), so I left it.
   - Health words in owner-built forms only warn (template rule); AGENTS.md says never ask for health records. Make them
     a refusal on this site?
   - Each owner-built form gets its own rate-limit budget per visitor (template design). Keep, or one budget per visitor?
   - Off-brand in the `/blocks` showcase only: the template's example photos (blue and rust vases) clash with this
     site's green. Replace them for this site, or leave them (production builds remove `/blocks`)?
   - Turn the blog on: write `blog.json` (title, description, words), then I port `src/app/(site)/blog/`.
   - The template divergences listed in the PR (site-owned hooks): port them to the template, or change this site?
8. Still open from before: check the live Home and /systems against the Revision 8 mockups; read the copy listed under
   "Copy written without verbatim Rev 8 text" in `docs/history/STATUS-history.md`; decide on the three review agents'
   wording ("the Huston Tech site").
9. **Port from the site template, when you say:** the four improvements of 2026-12-07 (template STATUS, Needs Grant 0), PROCESS
   rules 18 and 19 and, once they merge there, the search checks and the contact form fix.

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

## Last run: status brought up to date (2026-12-07)

Docs only, from a cloud session (Claude Fable) during Grant's check of all five repos. This file still said the catch-up PR
was open and the owner batch was waiting; both merged on 2026-11-26.
- Current state and Needs Grant now match GitHub and `main` (read 2026-12-07).
- The catch-up run's section moved to `docs/history/STATUS-history.md`, unchanged.
- Not changed: any code, setting or page. The site's rate-limit ids are 2101 to 2103 (`site.config.ts`).

| Measure | Value |
|---|---|
| Wall-clock time | about 10 minutes |
| Commits | 1 |
| Time in checks | under 1 minute (`check:process`) |
| Time waiting on CI | not waited |
