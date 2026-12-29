# Status history

Older history moved out of `docs/STATUS.md` on 2026-11-24, unchanged (the Changelog and the Archive as they stood
after the Revision 8 run). `docs/STATUS.md` keeps only the current state, Needs Grant, For the master and the last run.
PR numbers here are the numbers they had when written.



## The demo AI made ready (2026-12-20), moved from STATUS.md on 2026-12-21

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

## Last run: the editor call budget port (2026-12-21)

A live-site change, one pull request. Opus did all of it, docs included: the port was a three-way merge too coupled to hand off.
- Ported from the template: #123's GitHub half (one fixed reason word in every `github_error` log, and `platform_call_limit`
  when the platform's call cap is hit), #124 (the site's files read in batched GraphQL calls and cached by blob sha in `EDITOR_KV`;
  undo reads a change's files in a fixed number of calls; the 25-call budget test on a 40-page fixture site) and #122's
  docs/HOSTING.md section on Workers Paid. Kept here: no catalog editing, this site's thank-you links, the fixture examples.
- New here: the budget test also runs on this site's real files (17 pages, 10 items, 3 forms): the ask makes 16 calls (about 220
  on the old code). Edit mode's review writes its draft once per request (it wrote it twice; Workers KV allows one write per key
  per second); tests use the strict fake KV, and the budget test now runs every route with it.
- Reviews: review-code, review-a11y and review-security found nothing to fix; the whole-branch review found that a brand change's
  review also wrote its proposal twice (fixed the same way, the preview made before the one write) and that the real-site test
  named a fixed Home block (it now finds its field). No screen changed, so no design critique.

| Measure | Value |
|---|---|
| Wall-clock time | about 2 hours |
| Commits | 5 |
| Time in checks | about 25 minutes (five `check:fast`, two full `check`, the worker suite) |
| Time waiting on CI | in the pull request's CI when this was written |

## Last run: the two-offers, two-of-us refresh (2026-12-20)

An autonomous run with ultracode: Opus led, Sonnet built in parallel lanes, Haiku mapped blocks. One pull request, not merged.
- Research (visitor walk at 390 and 1440, five competitors, proof audit), then the spine and copy deck in `docs/superpowers/specs/`.
- Three Home directions, each pushed with a preview: A "Try it here", B "One edit, start to finish", C "The two of us". A judge
  panel that built none scored them (A 27, B 27, C 31 of 40) and C won, with the bold price, editor-first order and one link
  per sample card from A, and the before-and-after picture of one edit from B.
- One review (code, accessibility, security, copy, and a design critique per page, each checked by a skeptic); confirmed
  findings fixed or listed in Needs Grant. The editor videos re-recorded on the new Home; /demos previews refreshed.
- Local Lighthouse 95 to 100 on every audited page; local axe clean. The full a11y suite runs in CI (this Mac lacks the
  pinned Chromium; installing it needs Grant's OK).

| Measure | Value |
|---|---|
| Wall-clock time | about 6 hours 45 minutes, with a 40 minute pause for the usage reset |
| Commits | 17 |
| Time in checks | about 45 minutes (commit hooks, builds, axe, Lighthouse, one a11y run) |
| Time waiting on CI | in the pull request |

## Moved from Needs Grant on 2026-12-20

15. **The ask line and videos (15 December):** copy to approve: the ask line's words (listed in #102), the showcase's
    `stillAlt` and `typedLabel`, and the videos' words in `src/content/showcase-script.json` (yours; this site types "For the
    busywork"). Decide: whether "Stuck? Send it to Grant." should name Huston Logic, as the button does. Privacy wording before
    Edit mode is on: spoken words go to the browser's maker (Google, Microsoft or Apple) unless the device does it. Phone check: #102.

## The two a11y failures of 20 December (moved from Current state 2026-12-21)

Two `a11y` failures came with it (20 December). (1) Cause: the build now writes the owner's guide (`/_owner/guide`), and no route
  list named it; fix: `noindexRoutes` lists it when the build has it, so it is scanned (clean) but never indexed. (2) The
  logo-then-name Style test (`edit-mode-style.spec.ts:272`, mobile) is not caused by the editor: it fails the same way on the
  photo PR (editor off). It fails now and then in CI only: 6 of 20 runs on 20 December (the first at 00:58 UTC); the
  snapshot shows the last tap never reached "Use my business name instead". It never fails here (about 170 runs, 20 of them
  with CI's own Chromium, build 1255), and the double-tap idea did not reproduce. Cause unknown; no code changed. The gift
  card and catalog failures were real races, fixed in #109 and #112.

## Needs Grant 14, 17 and 18, done (moved 2026-12-21)

14. **Photos for the two new sample sites:** done on 2026-12-20. Left for a run that can build: `npm run demos:previews`, so the /demos cards show the photos. Still yours: approve the two sites' words (written in the run, made-up businesses).
17. **Photos for the three new posts:** done on 2026-12-19 (see 14). The posts' copy is approved for now (Grant, 20 December).
18. **First post's figures:** decided (Grant, 20 December): leave them as they are, although BrightLocal's linked page no longer shows them.

## Last run: two new sample sites (2026-12-20)

An autonomous process run: Opus led and reviewed, two Sonnet implementers built the sites in parallel, Haiku wrote this page.
- #118 (merged): Overprint Studio at `/demos/workshops`, its design direction (with a one-line table of the first four) in `docs/demos.md`, and every /demos preview refreshed, so the first four cards show their real photos. Its first CI run failed `a11y` on the `/blocks` showcase (an anchor id shared with another block, and Edit mode marks on later-step words and number fields); fixed and green.
- #119 (merged): Try-it and Edit mode put a sample site's footer after `<main>` again (it had jumped under the header on every sample); Grant asked for it during the run.
- Bakery pull request (open, auto-merge queued): Navel & Rye Bakehouse at `/demos/bakery` and its /demos preview.
- Reviews: review-code, review-a11y and review-security once per site, plus a design critique from 390 and 1440 screenshots; everything they flagged was fixed (focus kept at stepper limits, announced errors, one live total, state bugs, markup).
- Local Lighthouse for the two noindex pages: 1.00 performance, accessibility and best practices on each.

| Measure | Value |
|---|---|
| Wall-clock time | about 2 hours 30 minutes, plus a 30 minute pause |
| Commits | 13 (5 in #118, 1 in #119, 7 in the bakery branch including 2 merges of main) |
| Time in checks | about 35 minutes (commit hooks, full checks, local axe specs and Lighthouse) |
| Time waiting on CI | about 31 minutes for #118 and #119; the bakery PR is in CI |

## Last run: photos placed (2026-12-19)

A chat session with Grant at his Mac, one pull request.
- All 30 photo slots are placed: 9 across the four blog posts and 21 across the four sample sites. Each photo page was opened in
  Grant's browser and showed "Free Photo on Unsplash"; one first pick was a paid Unsplash+ photo and was replaced.
- Of the first 24, seven have a different photo from the first list (five had none; the fitness dawn photo was exercise bikes), and
  three more were swapped after seeing them cropped (therapy hero, fitness hero, the floor detail).
- Alt text on thirteen slots now says what the photo shows. `docs/photo-log.md` holds each source and photographer.
- Not done here: `npm run demos:previews` (this session cannot build), so the /demos cards still show the old previews.

| Measure | Value |
|---|---|
| Wall-clock time | about 25 minutes |
| Commits | 1 |
| Time in checks | about 2 minutes (check:fast; the build runs in CI) |
| Time waiting on CI | in the pull request (auto-merge queued) |

## Needs Grant 6.10 to 6.12, done in #117 (moved 2026-12-20)

   - 6.10 **Photos.** `npx wrangler r2 bucket create huston-site-uploads` (private);
     `npx wrangler r2 bucket lifecycle add huston-site-uploads expire-inbox --expire-days 31`; Cloudflare dashboard,
     Images: confirm it is available. `editor.uploads.bucket` `huston-site-uploads`, `enabled: true`, sync, check, PR,
     merge. From the phone at `/owner`: an iPhone portrait photo shows upright, a PDF downloads, a video is refused.
   - 6.11 **Edit mode (PR).** `editor.editMode.enabled: true`, `npm run check:config`, PR, merge.
   - 6.12 **The real AI.** Anthropic console, API keys: make a key in a workspace with a **monthly spend limit**.
     `npx wrangler secret put ANTHROPIC_API_KEY` and paste when asked (production only). `editor.editMode.ai.enabled:
     true` (defaults: Haiku reads, Sonnet plans, 100 asks a month, 30 a day), sync, check, PR, merge. The try-it demo's
     own AI (`TRY_IT_ANTHROPIC_API_KEY`) stays off until you decide on it and the privacy wording.

## Two new sample sites (2026-12-20), moved from STATUS.md on 2026-12-20

An autonomous process run: Opus led and reviewed, two Sonnet implementers built the sites in parallel, Haiku wrote this page.
- #118 (merged): Overprint Studio at `/demos/workshops`, its design direction (with a one-line table of the first four) in `docs/demos.md`, and every /demos preview refreshed, so the first four cards show their real photos. Its first CI run failed `a11y` on the `/blocks` showcase (an anchor id shared with another block, and Edit mode marks on later-step words and number fields); fixed and green.
- #119 (merged): Try-it and Edit mode put a sample site's footer after `<main>` again (it had jumped under the header on every sample); Grant asked for it during the run.
- Bakery pull request (open, auto-merge queued): Navel & Rye Bakehouse at `/demos/bakery` and its /demos preview.
- Reviews: review-code, review-a11y and review-security once per site, plus a design critique from 390 and 1440 screenshots; everything they flagged was fixed (focus kept at stepper limits, announced errors, one live total, state bugs, markup).
- Local Lighthouse for the two noindex pages: 1.00 performance, accessibility and best practices on each.

| Measure | Value |
|---|---|
| Wall-clock time | about 2 hours 30 minutes, plus a 30 minute pause |
| Commits | 13 (5 in #118, 1 in #119, 7 in the bakery branch including 2 merges of main) |
| Time in checks | about 35 minutes (commit hooks, full checks, local axe specs and Lighthouse) |
| Time waiting on CI | about 31 minutes for #118 and #119; the bakery PR is in CI |

## Last run: the photo run (2026-12-20)

An autonomous process run (Opus lead, Sonnet implementer, Haiku search and docs), one pull request.
- **Blocked:** the environment did not allow unsplash.com and pexels.com as briefed, so a personal environment that does
  was made. Both sites refused automated clients (a browser check). No workaround: no photo downloaded, all 24 slots in
  Needs Grant 14. A web search for the 5 empty slots found one unverified lead (fitness/room-plates).
- **Design critique** (screenshots at 390 and 1440: /demos, the four sample sites, the blog post) and fixes: the blog post
  drops abstract art and a missing-photo caption (an empty slot renders nothing until placed); engineering figure labels
  read FIG. 01 to 04; fitness hero and dawn shades darkened for WCAG AA text over any photo (worst case, a pure-white
  photo: headline 4.08 where 3 is needed). /demos previews refreshed.
- **Photo tools:** `place:photos` records a per-slot license; the shopping list says why nothing is placed.
- Reviews: review-code, review-a11y and review-security found nothing. Local a11y on these pages: 36 passed.

| Measure | Value |
|---|---|
| Wall-clock time | about 25 minutes to the pull request |
| Commits | 4 |
| Time in checks | about 4 minutes (two builds 17 s each, check:fast 78 s, check 82 s, a11y 34 s) |
| Time waiting on CI | in the pull request (auto-merge queued) |

## Needs Grant 6.1, 6.3, 6.4 and 6.7, done (moved 2026-12-20)

The editor went on in #107 with these steps done. Moved from `docs/STATUS.md`, unchanged.

   - 6.1 **GitHub App.** github.com, your picture, Settings, Developer settings, GitHub Apps, New GitHub App (on `ghuston`).
     Name `Huston Logic editor`, homepage `https://hustonlogic.com`, untick Webhook "Active". Repository permissions:
     Contents, Pull requests, Issues = Read and write; Checks, Metadata = Read-only; nothing else. "Only on this account".
     Create. Write down the **App ID** (top of the App page). Under Private keys press Generate: a `.pem` downloads.
     Install App, "Only select repositories", `huston-tech-website` only. **Installation id** = the number at the end of
     the installation settings URL. **Bot login** = `<slug>[bot]` (slug is in `github.com/apps/<slug>`).
   - 6.3 `npx wrangler kv namespace create OAUTH_KV` and `npx wrangler kv namespace create EDITOR_KV`. Each prints a
     32-character id: write both down (not secrets).
   - 6.4 **Cloudflare Access.** Dashboard, Zero Trust, Access, Applications, Add, Self-hosted. Name `Huston Logic owner`,
     domain `hustonlogic.com`, path `owner`. Login method One-time PIN. One Allow policy, Include = your email(s) only.
     Save, copy the **AUD tag**; the **team name** is the part before `.cloudflareaccess.com`. Do not protect `/mcp`,
     `/oauth` or `/.well-known`.
   - 6.7 **Turn the editor on (PR).** Fill `editor` in `site.config.ts`: `ownerEmails`, `access.teamDomain`, `access.aud`,
     `github.owner` `ghuston`, `github.repo` `huston-tech-website`, `appId`, `installationId`, `botLogin`,
     `workersSubdomain` `granthuston7`, `kv.oauth`, `kv.editor` (`rateLimitId` is already `2103`); `enabled: true` last;
     `npm run sync:config`, `npm run check:config`, PR, merge. You see the production deploy go green.

## Last run: the blog, four sample sites, and the owner home (2026-12-14)

Stage 3 of the run of 14 December. Grant moved the base mid-run: everything sits on #95's branch, stacked, and nothing merges
before #95. Opus lead; Sonnet implementers (blog, groundwork and therapy, fitness, engineering, home services, owner-home port).
- **#96** the blog (`/blog`, feed, footer link) and its first post, five sourced figures (checked through search: the source sites
  are refused by this session's network). **#97** `/demos` and four sample sites with their own chrome (a `demo` page option, demo
  blocks, a form that sends nothing), noindex, placeholders for every photo (Unsplash refused), and a link from Websites. **#98** the
  template's owner home, handoff guide and monthly note (this site's contact and forms handlers keep one monthly count, inert while
  the editor is off).
- **Proof:** `check` and `build:launch` pass at each step of the stack; #96 green on CI (a11y included); each sample site axe-clean
  at 390 and 1280 with `?try-it` working; Lighthouse 90 to 100 for performance on the samples; an editor-off production build of
  #98 differs from #97's only in the try-it script (the Owner home button's code, off in the demo).

| Measure | Value |
|---|---|
| Wall-clock time | about 2 hours (02:50 to about 04:50 UTC), beside stages 1 and 2's last PRs |
| Commits | about 20 across the three PRs, plus this STATUS |
| Time in checks | about 1 hour (full checks, launch builds, a11y suites, Lighthouse per sample site) |
| Time waiting on CI | see the PRs |


## Last run: upkeep, a11y race and wrangler (2026-12-13)

Cloud process run, one Sonnet session. Two small fixes, no visitor-facing change.

- **a11y race (old Needs Grant 0):** `scrollInstantly` in `tests/a11y/edit-sheet-support.ts` scrolls with
  `behavior: "instant"` and waits until `scrollY` rests; `edit-docs.spec.ts` and `edit-mode-tiles.spec.ts` use it before
  their scans, and the scrolled pass in `site.a11y.spec.ts` does the same at the bottom. No rule or threshold loosened.
- **ws (old Needs Grant 1, first part):** `wrangler` 4.170.0 to 4.171.0 (2026-12-03, 10 days old), exact pin, lockfile
  by npm 10.9.9. `ws` is now 8.23.1 everywhere (`npm ls ws`); `npm audit` no longer lists it (4 moderate `glob` left).
  `worker/worker-configuration.d.ts` was not regenerated: `wrangler types` here rewrites it far beyond the bump.
- Proof: `npm run check` passes; `WORKERS_CI=1 WORKERS_CI_BRANCH=main npm run build:launch` passes; all 13 production
  `out/` HTML files are byte-identical to `main`'s after removing per-build ids; 22 of 22 screens identical at 390 and
  1440. `edit-docs` and `edit-mode-tiles` specs, `--repeat-each=5`: 160 passed; `site.a11y.spec.ts`: 64 passed.

| Measure | Value |
|---|---|
| Wall-clock time | about 45 minutes to the commits, plus CI |
| Commits | 3 (the test fix, wrangler, this STATUS) |
| Time in checks | about 25 minutes (`check:fast` x2, `check`, 2 production builds, the screenshot gate, repeat runs) |
| Time waiting on CI | in the run summary |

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

## Moved from STATUS.md on 2026-12-11 (unchanged)

### Last run: status brought up to date (2026-12-07)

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

## Changelog

- 2026-11-21: this file restructured into Current state, Changelog, Needs Grant and For the master; the earlier task
  table, judgment calls and run notes moved to the Archive below (this PR). CLAUDE.md gets the "Status and source of
  truth" rules (#67, open).
- 2026-11-20: Revision 8 merged: two offers, Home rebuilt, new /systems page, /services, How I work, Past work, About
  and Contact updated, section motion with a JS failsafe, pipeline screenshots from demo data (#66).
- 2026-11-20: autonomy hooks, settings, selftest, Autonomous runs rules, PLAN.md and STATUS.md (#65).

## Archive

Notes from earlier runs, kept as written.

### Tasks

| # | Task | PR | State |
| --- | --- | --- | --- |
| 0 | Autonomy hooks, settings, selftest, workflow comments, Autonomous runs rules, PLAN.md, STATUS.md | #65 | merged |
| R8-1 | Inputs in, docs repointed | #66 | open, not merged (Grant merges after the preview) |
| R8-2 | Nav, offers, footer, contact topics (form, validation, Worker) | #66 | open |
| R8-3 | Home rebuilt to B1 (799 words) | #66 | open |
| R8-4 | New page /systems | #66 | open |
| R8-5 | /services: Websites, Care, FAQ | #66 | open |
| R8-6 | How I work, Past work, About, Contact | #66 | open |
| R8-7 | Section motion (§9.4), with a JS failsafe | #66 | open |
| R8-8 | Pipeline screenshots from local demo data (wired in R8-3) | #66 | open |
| R8-9 | Sweep: titles, OG alt, README, style-guide notes | #66 | open |

### Judgment calls

#### Revision 8 run (2026-11-20)

One branch (`feat/rev8-rework`), one PR (#66), one commit per task plus review fixes. Not merged: Grant merges after the preview.

**Copy written without verbatim Rev 8 text (please check on the preview):**
- /services SEO title "Services | Accelerated Websites | Huston Logic" and description "Every site I build is designed from scratch for one business. Fixed, and agreed in writing before I start." (B3 gives none; built from B3 sentences.)
- /services hero intro kept from Rev 7.1: "Some people come to me for a website. Some come because work keeps slipping between their tools. The process is the same either way…" It now sits above a websites-only page.
- /services closing: "Website, system or both: the free call sorts out which." (was "workflow").
- How I work: meta description "One process for websites and systems: …"; step zero "a new site, a system for your business, or both"; Website Ship paragraph "For six weeks after launch, small changes are included, and I fix anything that doesn't work as agreed." (B3's sentence, per Section F #5).
- Contact meta description: "Need a website, or an AI system for your business? …"; thanks page link "See the system →" to /systems (was "How a Workflow Review works →").
- About: removed "So a custom site, tested properly, starts at $750." (Section A: no price anywhere).
- Past work: "Custom systems" also in the sub-nav and SEO title ("Past Work | Websites & Custom Systems | Huston Logic"). Kept "(Systems projects.)" on How I work and "Client systems projects (2024–2025)" on Past work, since they describe past projects.
- /systems: the closing split into H2 "Start with the free call." and "I'll show it to you on my phone. The demo takes 90 seconds." The optional opener (two old pain lines) is left out.
- Interface strings: "Client quotes" and "App screens, demo data" (swipe-row names), screen captions "Today / Pipeline / Brief / Rule preview", "Demo data" under the screens, alt text for the four screenshots.

**Design calls:**
- Why-hire-me track: a straight track (the mockup's geometry: the arc's 16px bar, 60px stations, rust dot), horizontal from 1200px, vertical below, not a curved arc.
- Installing section: one column below 1024px, pairs beside screens from 1024px, three columns from 1280px.
- Hero stack on phones: a fixed 350×580 stage, scaled in steps below 390px so it fits from 320px.
- Phone door nudge: each door plays when it is half in view.
- Proof chips restyled as chips sitewide, so /past-work's survey row (copy unchanged) now looks like Home's and pops in once.
- Real app screenshots (local demo data from ~/huston-pipeline, captured read-only) instead of the drawn fallback. The Pipeline shot is the list view scrolled; the rule shot is the Rules page (the app has no separate rule-preview screen).
- Motion start frames have a 4-second CSS failsafe and a print reset, so copy can never stay hidden if JavaScript fails.

**Process calls:** worked in the main checkout (not a worktree); nav stays in `nav.ts` (offers in `site.ts`); contact topic values changed end to end in Task 2 so every commit compiles; local Lighthouse skipped (CI's required job is the gate).

**Left as is (minor):** swipe rows are a tab stop on desktop where nothing scrolls; crossing 1200px or 767px can replay the track or door moment; below ~280px the track's last label must stay on one line; "Two ways to start" names both the door band and the Contact intro; no current-page underline on /services (hash links never mark current; predates this run).

#### Autonomy hooks run

- Ported from `huston-logic/site-template` main (process v2, its PR #16), file by file, not copied blind. The hooks here
  matched the template except for the autonomy changes, so `guard-bash.mjs`, `protect-config.mjs`, `selftest.mjs`,
  `README.md` (hooks) and `settings.json` are the template's versions.
- Not ported: the template's genericized "this site" wording in `.claude/agents/review-*.md` (this is Grant's own site, so
  "Huston Tech site" stays), `npm run check:config` in `ci.yml` (no such script here), and the Lighthouse timeout fix from
  `huston-logic/pipeline` PR #26 (it is for a 17-page board; here Lighthouse runs 10 routes in about 9 minutes under the
  15-minute limit).
- Workflow edits are comment-only: the "informational, not required" comments were stale, since `a11y`, `lighthouse` and
  `dependency-review` are required in the ruleset.

### Stop queue

- none (Revision 8 run: nothing needed secrets, DNS, money, accounts or real email; the pipeline screenshots worked, so the fallback was not needed)

### Flagged dependencies

none

## Run: Port the website process (2026-11-24, moved from STATUS.md unchanged)

One branch (`chore/port-website-process`), one PR (#69). No page, copy, image or style changed.

- Added `scripts/check-process.mjs`, its 12 tests and `scripts/process-rules.json` (rule 7 off); `package.json` gets
  `check:process`, `test:scripts` and `check:fast`, and `check` is now `check:fast` then the build.
- `lighthouserc.cjs`: `numberOfRuns` 5 to 3 (approved). No threshold or assertion touched; the README sentence says 3.
- Added `docs/PROCESS.md` (follows the template, with this repo's own timings), `docs/LAUNCH-CHECKLIST.md`, the one
  line at the top of `docs/pipeline/README.md`, and this plan: `docs/superpowers/plans/2026-11-24-port-website-process.md`.
- Stale "5 runs" and command-list text fixed after the review: the Lighthouse summary heading in
  `scripts/lighthouse-summary.mjs`, the Checks block in AGENTS.md and the command list in README.md.
- CLAUDE.md: "Autonomous runs" is the template's; the full-check-on-every-commit lines now say `check:fast` per commit
  and `check` before the PR; the Status rules match the new four-part, 150-line file.
- This file cut to its four parts; the Changelog and the Archive moved unchanged to `docs/history/STATUS-history.md`.
  The old Needs Grant item "review and merge the two docs PRs" is done (both merged) and was dropped; items 2 and 3 of
  the old list are kept as items 2 and 3 above.
- PROCESS.md is the template's text, so its "Where facts live" and rule 7 still describe the template repo and name
  `check:scope` and `docs/CHANGE-SCOPE.md`, which this repo lacks (Needs Grant, item 5). Left as copied on purpose.
- Owner-only files written as proposals in the scratchpad, plus one batch script (Needs Grant, item 1).

Timing (this Mac, cold build):

| Measure | Value |
|---|---|
| Wall-clock time | about 8 minutes (14:40 to 14:48 by this Mac's clock) |
| Commits | 6 |
| Time in checks (all runs this session) | about 2 minutes |
| Time waiting on CI | not measured: auto-merge was queued and the run ended |
| Old `npm run check` | 10.5 s |
| New `npm run check:fast` | 5.8 s |
| New `npm run check` | 11.8 s |

## Run moved 2026-11-26: Last run: Form to the app, and hosting wording (2026-11-24)

Two branches, two PRs. Plan: `docs/superpowers/plans/2026-11-24-w1-w3.md`. The previous run (Port the website process,
#69) moved unchanged to `docs/history/STATUS-history.md`.

- **PR A, `feat/form-to-pipeline` (W1):** new `worker/intake.ts`. In production, with `INTAKE_SECRET` set, the Worker
  posts name, email, business and a labelled message (need, topic link, tools, current website, heard-about) to
  `https://pipeline.hustonlogic.com/intake` and skips the Sheet. Unset, a non-2xx, a redirect or a network failure falls
  back to the Sheet. The email to you always sends and starts its trailer with "Saved to: ...". Visitors see success if
  the app, the Sheet or the email got it. Previews never call the app. `INTAKE_SECRET` is not in `secrets.required`.
  Rate limiter ids 1001 and 1002 became 2101 and 2102 (a counter reset on deploy; the old ids are shared with other
  Workers). The `wrangler.jsonc` edit went through, so nothing is queued for hand-copying.
- **Reviews:** review-code and review-security ran once on the branch. Fixed with tests that failed first: a redirect
  from the app is never followed (it would resend the secret), the message is cut on a character boundary with a visible
  note, and retries are covered. Deferred minors: a missing space in the existing "Business:" line of the email; a 429
  from the app is retried at once; a very long message in 3-byte characters could pass the app's 16 KB limit (the Sheet
  then takes it).
- **PR B, `feat/hosting-wording` (W3, #70):** 22 copy lines changed in `src/content/` plus one amendment bullet in
  `docs/website-rev8.md`. No price added; the site says hosting is a flat fee, with no figure. Auto-merge not enabled.
- `docs/pipeline/` is a copy of the template's handbook, so I did not update it for the app hand-off or the new wording.

Timing (this Mac; start time not noted, so the span is approximate):

| Measure | Value |
|---|---|
| Wall-clock time | not measured; commits run 21:25 to 21:30 by this Mac's clock, plus reading and review time before |
| Commits | 6 (5 on PR A, including this file, and 1 on PR B) |
| Time in checks (all runs this session) | about 1.5 minutes (6 fast checks, 2 full checks) |
| Time waiting on CI | not measured: PR A's auto-merge was queued and the run ended |
| Reviews | review-code and review-security, once, on PR A |

## Run moved 2026-12-07: Last run: Catch up to the template (2026-11-25 to 26)

One branch, `chore/catch-up-to-template`, one PR, not merged. Plan: `docs/superpowers/plans/2026-11-25-catch-up-to-template.md`.
Gate for every step: screenshots of 12 pages at 390 and 1440 against a build of main (all identical), head tags and
visible text (same; extra section ids on /about, /how-i-work and /services only), anchor jumps, sticky nav and the
mobile menu (same), plus `check:fast`. The contact Worker path is unchanged from main.

- **Step 1, convert to blocks:** arbitrary Tailwind values became tokens (same pixels); the template's block system,
  config generators (`site.config.ts`, `sync:config`, `check:config`, `check:content`, `check:design`) and libraries
  came in; all 9 pages became `src/content/pages/*.json` made of 28 site blocks; menus come from the page files.
- **Step 2, move the content:** 5 testimonials became collection items (every field kept), business details and brand
  moved to `business.json` and `brand.json` (palette generated), the notice is wired and empty. No articles existed.
- **Step 3, editor ports:** site editor and uploads (off), collections and brand settings, forms and downloads (route
  `/api/forms/<id>`, same save chain as the contact form, no form added). Blog routes and the template's placeholder
  example items left out: they would add a live placeholder page.
- **Step 4, process items:** PROCESS.md rules 13 to 17, gzip in the preview server, `_redirects` and its check,
  OFFBOARDING, TEMPLATE, proposals, the ruleset JSON, `.npmrc` without `engine-strict`.
- **Reviews:** review-code, review-a11y and review-security once on the branch, then a design critique of `/blocks`
  at 1440 and 390. Fixed: client code on every page, copy that had moved into a component, the showcase's extra h1s
  and duplicate ids, README and AGENTS.md accuracy. Live pages load 11 KB more gzipped JavaScript than main (198 KB
  against 187 KB, a chunk Next shares with the new form code); Home still scores 1.0 for performance. Decisions above
  under Needs Grant 7.

| Measure | Value |
|---|---|
| Wall-clock time | about 2 hours 40 minutes (23:45 to about 02:25, this Mac's clock) |
| Commits | 24 on the branch, including this file's fix |
| Time in checks | about 75 minutes, estimated: about 13 full gate runs (build, 24 screenshots, behaviour, `check:fast`) |
| Time waiting on CI | none in the run: CI starts with the PR, which I did not wait on |

## Record: moved from STATUS.md on 2026-12-14 (unchanged)

## Last run: Edit mode builds 7 to 9 and the showcase film (2026-12-13)

Cloud draft, never merged in the run. The port (builds 7, 8, 9) is in the commits below it; this part adds the film.
- Ran `npm run showcase:record` on this site's try-it demo (20.0 s, mp4 335 KB, webm 546 KB, poster 57 KB, 939 KB
  together). The recorder's headline selector now also finds this site's marked `h1` line.
- New site block `try-showcase` (after the two doors on Home): the film in a token-drawn phone frame, the four steps as a
  numbered list, a "Try editing this page →" link (only in builds that carry try-it). No autoplay and no loop (AGENTS.md
  Motion rules): it starts only when Play is pressed; the `<video>` (`preload="none"`, muted) mounts only near the screen;
  with reduced motion four still pictures show instead. Checks: `check:content`, `check:design`, `check:fast`, a11y on
  every page with and without reduced motion, `build:launch` (production build) and local Lighthouse.
- Judgment calls: step 2's words say "sample ask" (the demo AI is off); the film's pictures are fixed files, so Edit mode
  cannot swap them (listed by `report:fixed-images`).

| Measure | Value |
|---|---|
| Wall-clock time, commits | about 1 hour for this part; 2 commits (the film block, this STATUS) |
| Time in checks, waiting on CI | a11y 3 runs about 3 minutes, `build:launch` 1, Lighthouse all 9 pages about 14 minutes (performance 95 to 100); CI not yet run |

Earlier today (#94, merged, all checks green): the a11y scan race fixed (`scrollInstantly`), `wrangler` 4.171.0 (`ws` 8.23.1); production pages byte-identical, 22 of 22 screens identical, `build:launch` passes.
- Home shows a short film of the editing demo; it plays only when the visitor presses Play.
- This repo now follows the site template's docs/PROCESS.md.
- hustonlogic.com has no blog yet; turning one on needs real words for the blog page first.

## Record: moved from STATUS.md on 2026-12-14 (unchanged)

### Last run: Edit mode build 10 and the showcase redone (2026-12-13 to 14)

Stage 2 of the run "Edit mode build 10". Draft #95, never merged in the run. Opus lead; one Sonnet implementer.
- **Port:** the template's #84 to #94 (big asks, thin and off; build 10; the a11y run's 13-minute cap and a test server that compresses
  each file once; the booking specs' hydration wait). Repeated sets became lists of objects (insights categories, services paragraphs and
  details, service groups, case studies' meta, built, results and screenshots); the Home doors' words became fields, tappable as Text.
- **Showcase:** "See the AI-accelerated editor in action!", two films recorded here (phone 2.5 MB, computer 3.8 MB with posters, about
  67 s each, WebVTT captions, a "Read what happens" text version, stills under reduced motion, nothing loaded before Play), the line under
  both, and "Try it yourself:" with `?try-it=headline|style|sample` (new in the demo, to go back to the template).
- **The sticky header:** text shows faintly through it on `main` too (97% opaque by design, style guide 7.1). Not changed.
- **Proof:** CI: check, lighthouse, dependency-review and CodeQL green; a11y passed every test it reached (702) before its cap; `build:launch` passes; `report:changes -- --all`: only Home and `/blocks` differ;
  Lighthouse Home 96 to 99 performance, 100 accessibility, best practices and SEO.

| Measure | Value |
|---|---|
| Wall-clock time | about 3 hours 45 minutes (21:40 to 01:25 UTC), beside two other stages |
| Commits | 11 plus this STATUS |
| Time in checks | about 1 hour (full a11y suites on a shared machine, builds, Lighthouse, the films) |
| Time waiting on CI | about 45 minutes (three CI runs) |

## Record: Needs Grant item 9 moved from STATUS.md on 2026-12-14 (unchanged)

9. **Decide** (none blocks a merge):
   - Wire the template's payments, booking, quote and visit routes into this site's Worker entry, if this site ever
     uses them (today they are 404s; their code and tests are in place).
   - Audit `/blocks` in Lighthouse the template's way (no SEO category)? It changes `lighthouserc.cjs` (no threshold).
   - Health words in owner-built forms only warn (template rule); AGENTS.md says never ask for health records. Refuse?
   - Each owner-built form gets its own rate-limit budget per visitor (template design). Keep, or one budget?
   - The template's example photos in the `/blocks` showcase clash with this site's green (production removes `/blocks`).
   - Turn the blog on: write `blog.json` (title, description, words), then I port `src/app/(site)/blog/`.

## Moved from STATUS.md on 2026-12-15

## Last run: prices, a readable post, sample sites worth showing (2026-12-14)

Cloud process run from 05:59 UTC, stacked on #98 (nothing merges before #95). Opus lead; Sonnet builders and reviewers.
- **#99 (A):** a website $750 right now plus hosting from $17 a month on `/services` (Price line, FAQ); the no-price rule
  gone from AGENTS.md (no price in structured data); BrightLocal's 22% said as the source says; `/insights` 301 to `/blog`;
  `scripts/preview.mjs` redirects slash forms like Cloudflare does (157 addresses checked both ways).
- **#100 (B):** the post in five sections with lists, bold figures, a figures block, a bar chart and three photo slots;
  body parts `figures`, `chart`, photo `slot`; `npm run place:photos` and `photos:list`. CI green.
- **#101 (C):** the four samples and `/demos` reworked (direction per site, four builders, two screenshot reviews by
  reviewers who never saw the code); one display font each, arrive-on-scroll layer, designed form controls, 21 photo
  slots, a signature moment each; `/demos` frames that pan (`npm run demos:previews`). Full a11y suite 772 passed, 0
  failed; Lighthouse medians 100 on `/demos` and each sample. unsplash.com is refused here: photos are listed in
  `docs/demo-photos.md`, placeholders until placed.
- **After the pause (resumed 22:29 UTC):** on #101 the sample sites' arrivals now wait for a class their observer sets, so a
  failed script hides nothing; and the a11y specs that rebuild `/blocks` wait for hydration (a race that failed 4 times in 10
  under CI load; 34 of 34 pass now). Stage 4 (site-template #99 to #103) is recorded in that repo's STATUS.

| Measure | Value |
|---|---|
| Wall-clock time | 05:59 to 08:31 UTC, paused, then 22:29 to about 23:45 UTC |
| Commits | about 45 on this repo across #99, #100, #101 |
| Time in checks | about 1.5 hours (full checks, builds, the a11y suite three times, Lighthouse medians) |
| Time waiting on CI | in parallel with other work; #100 green, #99 and #101 a11y need the owner-only shard fix |

## The photo run (2026-12-20), moved from STATUS.md on 2026-12-19

An autonomous process run (Opus lead, Sonnet implementer, Haiku search and docs), one pull request.
- **Blocked:** the environment did not allow unsplash.com and pexels.com as briefed, so a personal environment that does
  was made. Both sites refused automated clients (a browser check). No workaround: no photo downloaded, all 24 slots in
  Needs Grant 14. A web search for the 5 empty slots found one unverified lead (fitness/room-plates).
- **Design critique** (screenshots at 390 and 1440: /demos, the four sample sites, the blog post) and fixes: the blog post
  drops abstract art and a missing-photo caption (an empty slot renders nothing until placed); engineering figure labels
  read FIG. 01 to 04; fitness hero and dawn shades darkened for WCAG AA text over any photo (worst case, a pure-white
  photo: headline 4.08 where 3 is needed). /demos previews refreshed.
- **Photo tools:** `place:photos` records a per-slot license; the shopping list says why nothing is placed.
- Reviews: review-code, review-a11y and review-security found nothing. Local a11y on these pages: 36 passed.

| Measure | Value |
|---|---|
| Wall-clock time | about 25 minutes to the pull request |
| Commits | 4 |
| Time in checks | about 4 minutes (two builds 17 s each, check:fast 78 s, check 82 s, a11y 34 s) |
| Time waiting on CI | in the pull request (auto-merge queued) |

## Three blog posts (2026-12-20), moved from STATUS.md on 2026-12-19

An autonomous process run (Opus lead and writer, Haiku docs), one pull request.
- **Research:** the session's network refused every source site; Grant allowed nine hosts on his Default environment (an approval card). Opened and read: Pew Research Center (July 2025), BrightLocal's Local Consumer Review Survey 2026, Consumer Search Behavior (2025), Local AI Visibility Study (September 2026) and Small Business Marketing Report 2026, Google's guide for site owners on AI features (updated 2 December 2026), and HTTP Archive's Web Almanac 2025 CMS chapter (January 2026). Not used: Clutch and GoodFirms (a bot check), BrightLocal's ChatGPT sources study (2024), Wix's and Squarespace's prices (served for another region, or mixed with a promotion).
- **Posts:** three, each with a figures block, one chart, bold key points, two empty photo slots and a 'Try this this week' ending. No AI app named; no price but the Websites page's.
- **Checks:** titles and descriptions unique on all 14 indexable pages, no vague link text; search checks D1 to D4 pass on a local build; axe clean on the five blog pages at 1280 and 375 (run with this machine's Chromium; the repo's Playwright wants a browser not installed here). Reviews: review-security clean; review-a11y and review-code raised the 'the blog' link text and one wording, both fixed.
- STATUS.md was 162 lines on main (check:process failed); the photo run's section moved to history unchanged.
- **CI:** `a11y` shard 3 failed twice (one re-run) on the known Style test `edit-mode-style.spec.ts:272`, mobile; nothing in this PR touches it (Needs Grant 16).

| Measure | Value |
|---|---|
| Wall-clock time | about 25 minutes to the pull request |
| Commits | 4 |
| Time in checks | about 6 minutes (three check:fast 83 s each, four builds about 16 s, axe 30 s, check 108 s) |
| Time waiting on CI | in the pull request (auto-merge queued) |

## Moved out of STATUS.md on 2026-12-24 (unchanged)

### Current state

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

### Needs Grant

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

### Needs Grant: the refresh pull request

R1. **Read and approve the copy** listed page by page in the PR (it changes the meaning of copy, so it waits for you). New in this run: the typing field's name for screen readers, "Type a new line for Corner Loaf's page".
R2. **Decide:** the client quotes stay a swipe row on phones; the blog rows keep dates and summaries; Home's blog section has no "Read the blog" link (A's words; adding it back also needs the blog page in the a11y test rig, `pageFiles` in `tests/a11y/edit-sheet-support.ts`); A's desktop headline runs to four lines.
R3. **Words outside the deck that still say one person or the old offers:** How I work's "Site Care ... care plan" paragraph (`how-i-work.json:89`), "I design every page..." in two blog posts, and the Websites page's client quote, which has no "Custom systems" label.
R4. **Done:** Business apps "Past work" now reads "Two custom systems projects."; the former-agency clause is gone from "What I set up". Past work and About still describe the agency work (unchanged, as on the live site): say if those should change too.
R5. **Photo slot waiting:** `websites/phone-at-the-counter` (1600 x 1200, a hand holding a phone at a shop counter, no face). It is off the page until placed; add `photoSlot` back to the care section of `services.json` then. **Photos that would help (R6):** each of you at work (at a laptop, on a call, a client's site on a phone), and one of Anaise designing.

### Last run: Home direction A on the refresh pull request (2026-12-21)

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

# Moved out of STATUS.md on 2026-12-29

- **At the template's newest code (its #148):** Edit mode build 12. A tap types words at once; photos, prices, hours, days off and the announcement each have a short screen; **Quick changes** lists the jobs; lists are added to and moved on the page; the site asks one quick question at a time; **Publish** checks how the changes look first. On here: the questions (US). Off: reviews, `timed.rebuild`, catalog editing, big builds, the demo's AI, every `motion` option.

- **Try publishing a change again.** Your test closure for January 1 (#137) was closed without going live, on Dec 27. Its checks had failed because our own tests expected an empty announcement; your change was fine, and the tests are fixed (#138). In Edit mode, make the closure (or any small change) again and press Publish. It should go live by itself in about 20 minutes.

- **A. Test it on your phone, in this order.** (1) The samples, in a **private window** (signed in, you would get your real editor instead of the demo): `https://hustonlogic.com/demos/bakery?try-it`, then the other five. (2) Your own site: `https://hustonlogic.com/owner`, **Edit this site**: answer the quick question, change the headline, press **Undo**. (3) One ask: tap the headline, **Ask**, type "make this shorter", **Send**; expect new words marked unpublished. If it says "could not be reached": Cloudflare, Workers & Pages, `huston-site`, Logs (Live), ask again, send Claude the `ask_no_answer` or `github_error` line.

- **C. Decide: Workers Paid ($5 a month for the account; docs/HOSTING.md, "Workers plan"), recommended.** An ask fits the Free plan's 50-call limit (16), but Free's CPU time and 1,000 KV writes a day are not measured here. Cloudflare dashboard, Billing.

- **F. Build it for me, about 10 minutes** (`docs/proposals/big-ask-files/README.md`, steps 1 to 5). (1) Anthropic: a workspace `Site builds` with a monthly spend limit (suggested $50) and a key. (2) GitHub, this repo, Settings, Secrets and variables, Actions: the secret `ANTHROPIC_API_KEY`. (3) The variables `EDITOR_BOT_LOGIN` = `huston-logic-editor[bot]` and `BIG_ASKS` = `on`. (4) Copy the three workflow files in and push. (5) Tell a run "pushed". A build costs about $2 to $5 (an estimate, not measured).

- hustonlogic.com has the newest editor (build 12): tap a thing and change it, a list of common jobs, hours and days off, and a check before publishing; anyone can try it on the site and its six sample sites, with nothing saved.

- The site editor, photo uploads, Edit mode and its ask box are on for hustonlogic.com; one ask now makes 16 outgoing calls instead of about 220, under the Workers Free plan's 50-call limit (Paid still recommended), and every failure says why in the log. The try-it demo's own AI is ready but off: 20 asks a day, 3 per visitor, at most about $1.70 a month at those caps.

## Last run: the template's build 12 ported here (2026-12-23 and 24)

Step 1 of an autonomous run over four repos, in the cloud: #127, and a small follow-up (#128) with the later template fixes. Opus led and reviewed; Sonnet and Opus builders did the port, the sample sites and the specs.
- **Ported:** everything the template had through its #148 (Edit mode build 12, #100 to #102, catalog editing, all off but the quick questions).
- **This site's own:** plain names and marks on its sections, the six samples' hours, prices and Quick changes, the "Try editing this site" button, fresh showcase videos and sample pictures.
- **Found here and fixed in the template first:** site-template #141 (a site's sections say which jobs they answer) and #142 (a signed-in owner on a sample page is not offered this site's hours, closures or contact details; "Tap to change" on a two-line headline). Later, from Dylan's site: #144 (the name beside a logo picture is typed) and #145 (the editor's rings show on a dark page); from the jewelry site: #148 (the demo's new page opens at its top).
- **Browser tests on GitHub:** the suite outgrew its 13-minute limit on this site's bigger pages. Fixed without touching a limit or a test's checks: recordings no longer film the screen (site-template #143), and the samples' sections have a showcase page of their own (`/blocks/samples`).
- **Test owners** (simulated, not technical, 390 wide): the bakery 7 of 7 jobs, Home 7 of 7, no wrong tap. Both noticed that a day off comes down only at the next publish (Needs Grant D).
- **Lines corrected in this file:** "Edit mode is off", the old port point (#105) and the finished phone checks; the old text is in the history file.
- **Reviews:** code (9 findings), accessibility (4), security (7): fixed, or left by ruling: the days-off list has no heading of its own (as in the template), and `site-organization.ts` stays unused here.

| Measure | Value |
|---|---|
| Wall-clock time | 3 hours 25 minutes, 22:46 to 02:11 UTC (#127 merged) |
| Commits | 36 |
| Time in checks | about 1 hour 30 minutes of machine time, side by side with the building |
| Time waiting on CI | about 28 minutes for the last push (one group rerun on a faster machine) |
