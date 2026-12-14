# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-14 (cloud session; stage 2 of the run "Edit mode build 10": the draft brought to build 10 and the showcase redone).

- **Live:** hustonlogic.com serves `main` as of #92 (the editor, merged 2026-12-13). Visitors get the "Try editing this
  site →" link on Home and the try-it demo at `?try-it` on any page.
- **Open (draft, not merged, #95):** the template's Edit mode builds 7 to 10 ported (looks, business and voice, history,
  Switch page, Files, easier sign-in; build 10: tap what I meant, Format, reorder and hide, Everywhere, Events, What changed,
  the computer panel, the note box), and the showcase redone with two films and three "Try it yourself" links. On CI every
  test that ran passed; the a11y job stops at its 13-minute cap with about 16 of 800 tests left (Needs Grant 12). Draft.
- **What is in the code and off:** the editor, uploads, collections and forms (since #73), Edit mode for the owner (tap to
  edit, the ask box), tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards and booking.
- **Brand:** this site is not fixed-brand (`fixedBrand: false`), so Edit mode's Style tile offers brand and accent colors
  and the three fonts, with the every-page warning.
- **How the Worker is laid out:** this site's own contact form and forms route (`worker/site-contact.ts`, `site-forms.ts`)
  answer `/api/contact` and `/api/forms/<id>` as before; the template's Worker (`worker/contact.ts`) answers every other
  `/api` path, where everything is off (404). See AGENTS.md, `worker/`.
- **Process:** `docs/PROCESS.md` follows the template at 1296279 (rules 1 to 19; unchanged at 1b28293). Cloud runs:
  `docs/CLOUD-RUNS.md` (now says: run the build command Cloudflare really runs, `npm run build:launch`).
- **Stop queue:** the real editor and the real AI (accounts, secrets: Needs Grant 6). No dependency added.

## Needs Grant

In order:

0. **Dependency follow-up (a run can do it; tell me if you would rather decide):**
   - **glob alert (moderate):** `glob` 7.2.3 sits under `rimraf` 3 under `chrome-launcher` 0.13.4 under `@lhci/cli`
     0.16.1 (the Lighthouse test tool). The only fix is `@lhci/cli` 0.17.0 (published 2026-12-09): a 0.x minor jump,
     which npm treats as a major, and it also moves Lighthouse 13.6 to 13.8 and `chrome-launcher` 0.13 to 1.2, so the
     required `lighthouse` check measures with a newer Lighthouse. Not taken. Earliest under the 7-day rule:
     2026-12-16; then a PR with all checks, watching the Lighthouse scores. Risk meanwhile: none for visitors; it runs
     only in the CI `lighthouse` job, where `rimraf` deletes a temp Chrome folder by a plain path (no `ignore`, no
     braces), so the faulty code path is not reached.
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
9. **Decide** (none blocks a merge):
   - Wire the template's payments, booking, quote and visit routes into this site's Worker entry, if this site ever
     uses them (today they are 404s; their code and tests are in place).
   - Audit `/blocks` in Lighthouse the template's way (no SEO category)? It changes `lighthouserc.cjs` (no threshold).
   - Health words in owner-built forms only warn (template rule); AGENTS.md says never ask for health records. Refuse?
   - Each owner-built form gets its own rate-limit budget per visitor (template design). Keep, or one budget?
   - The template's example photos in the `/blocks` showcase clash with this site's green (production removes `/blocks`).
   - Turn the blog on: write `blog.json` (title, description, words), then I port `src/app/(site)/blog/`.
10. Still open from before: check the live Home and /systems against the Revision 8 mockups; read the copy listed under
    "Copy written without verbatim Rev 8 text" in `docs/history/STATUS-history.md`; decide on the three review agents'
    wording ("the Huston Tech site").
11. **#95, the draft (yours to merge):** read its "New words" (the showcase words and the phone line's two alternatives, the film
    captions, the template's build 10 words), walk the iPhone and computer checks in its description, then mark it ready and merge.
12. **Before merging #95 (owner-only):** the suite (about 800 tests) needs 10 to 14 minutes on CI against a 13-minute cap, so its
    `a11y` check stops short (every test that runs passes). Fix, three shards behind the same `a11y` check:
    `cp docs/proposals/a11y-shards/ci.yml.proposed .github/workflows/ci.yml`, `node .claude/hooks/selftest.mjs`, then a PR.

## For the master

- The site has two offers: Accelerated Websites and AI-Centric System Redesign (no Workflow Review, no Zoho specialty).
- No price, rate or dollar amount appears anywhere on the site; prices are discussed in person.
- hustonlogic.com form contacts go to the Pipeline app once the secret is set, with the Sheet as fallback.
- hustonlogic.com is built the template's way: pages are data files made of blocks, ready for owner editing by chat.
- The site editor, photo uploads, collections and owner-built forms are in place on hustonlogic.com but switched off.
- Try-it mode (anyone can try editing hustonlogic.com, nothing saved) is public on hustonlogic.com.
- On hustonlogic.com every button's words and destination, every list's items and the Home card stack's words can be changed by tapping.
- hustonlogic.com keeps its own brand settings editable (not a fixed brand); Style changes show a warning that they change every page.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.
- Home's showcase shows the editor in two films, from a phone and from a computer, and three links that open the demo where each step starts.
- The voice guide now welcomes an exclamation point where the excitement is real: at most one per section, never two in a row.

## Last run: Edit mode build 10 and the showcase redone (2026-12-13 to 14)

Stage 2 of the run "Edit mode build 10". Draft #95, never merged in the run. Opus lead; one Sonnet implementer.
- **Port:** the template's #84 to #94 (big asks, thin and off; build 10; the a11y run's 13-minute cap and a test server that compresses
  each file once; the booking specs' hydration wait). Repeated sets became lists of objects (insights categories, services paragraphs and
  details, service groups, case studies' meta, built, results and screenshots); the Home doors' words became fields, tappable as Text.
- **Showcase:** "See the AI-accelerated editor in action!", two films recorded here (phone 2.5 MB, computer 3.8 MB with posters, about
  67 s each, WebVTT captions, a "Read what happens" text version, stills under reduced motion, nothing loaded before Play), the line under
  both, and "Try it yourself:" with `?try-it=headline|style|sample` (new in the demo, to go back to the template).
- **The sticky header:** text shows faintly through it on `main` too: it is 97% opaque by design (style guide 7.1). Not changed.
- **Proof:** CI: check, lighthouse, dependency-review and CodeQL green; a11y passed every test it reached (702) before its cap; `build:launch` passes; `report:changes -- --all`: only Home and `/blocks` differ;
  Lighthouse Home 96 to 99 performance, 100 accessibility, best practices and SEO.

| Measure | Value |
|---|---|
| Wall-clock time | about 3 hours 45 minutes (21:40 to 01:25 UTC), beside two other stages |
| Commits | 11 plus this STATUS |
| Time in checks | about 1 hour (full a11y suites on a shared machine, builds, Lighthouse, the films) |
| Time waiting on CI | about 45 minutes (three CI runs) |
