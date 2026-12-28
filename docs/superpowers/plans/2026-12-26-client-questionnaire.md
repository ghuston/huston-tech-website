# Plan: the client questionnaire at /start

Design: `docs/superpowers/specs/2026-12-26-client-questionnaire-design.md` (read it first; it wins over this file).
Shared shapes: `src/lib/start-types.ts` (already committed; change it only by telling the main session). One pull
request from `claude/start-questionnaire-1`. Two builders work side by side in their own worktrees and never touch
each other's files; the main session merges, reviews and opens the pull request.

Rules for both builders: `npm run check:fast` before every commit; small commits; no new dependency; no change to the
CSP, the contact form, a required check or a template Worker file; never write a style class name in a doc or a test
comment (Tailwind reads them); copy comes from Grant's brief word for word (it is quoted in full in the builder's
prompt), and any word the brief does not give is written in his voice and listed in `docs/start-copy.md` for approval.

## Builder W: the Worker, the rules and the brief

Files W owns: `src/lib/start-answers.ts`, `src/lib/start-brief.ts` and their tests, `worker/site-start.ts`,
`worker/site-start-*.ts` and tests, `worker/api.ts`, `worker/api.test.ts`, `worker/index.ts` (one branch),
`scripts/config-rules.mjs` and its test, `site.config.ts` (`start` block), `wrangler.jsonc` and
`worker/worker-configuration.d.ts` (generated), `docs/HOSTING.md`, `docs/SECRETS.md`, `README.md`.

1. `src/lib/start-answers.ts` (pure, import-free but for `start-types.ts`): `cleanAnswers(questions, raw)` drops
   unknown screens and options, cuts every text to its cap and returns a valid `StartAnswers`; `neededMissing(who,
   answers)` lists which of the four needed are missing; `skipped(questions, answers)` lists unanswered screens;
   `whoProblems(who)` (business, first name, an email shape). Tests first.
2. `src/lib/start-brief.ts`: `buildBrief(who, answers, questions, files)` as spec section 10, in that order, client
   text quoted on its own lines. Tests first, on three fixtures built against a small fixture `StartQuestions` in the
   test file (full, sparse, hostile: a formula-looking answer, markup, a very long answer), plus the size bound: every
   cap at once stays under 40,000 characters. A second test file runs the same checks on the real
   `src/content/start.ts` once builder S has committed it (skip cleanly while the file is absent).
3. Config: `start: { rateLimitIds: { begin: { production: "2104", preview: "2105" }, keyed: { production: "2106",
   preview: "2107" } } }` in `site.config.ts`; `scripts/config-rules.mjs` adds `START_RATE_LIMIT` (5 per 60 s) and
   `START_KEYED_RATE_LIMIT` (40 per 60 s) to `ratelimits` and to `previews.ratelimits` only when the block is set,
   and refuses ids that are missing, not whole numbers, or equal to each other or to the contact and editor ids
   (tests in the existing style). `npm run sync:config`, then regenerate the Worker types. Update the register in
   `docs/HOSTING.md` (this site's row gains the four ids; note the stale "editor off" text is not yours to fix).
4. `worker/site-start.ts`: the six routes of spec section 8 with the contact route's layers in the same order (read
   `worker/site-contact.ts` for each helper), `X-Start-Key` hashing (SHA-256, hex) in one small function, the entry in
   `EDITOR_KV` under `intake:<hash>` with a 180-day life renewed on every write, the preview path (no KV: `begin`
   answers `key: null`; `send` takes a Turnstile token), fail-closed rate limits, fixed log events only (never the
   key, the hash, an address or a client's words). Split by concern into `site-start-store.ts` (KV entry),
   `site-start-mail.ts` (the link email of spec section 5, word for word, and Grant's two notes) and
   `site-start-files.ts`.
5. Send: `appendRow` from `worker/site-sheets.ts` with the eleven columns of spec section 6, tab `Questionnaires` or
   `Questionnaires preview`; Grant's plain-text note; success only if the row or the email went through.
6. Files: raw body, `X-File-Name` header (URI-encoded), `detectKind` and `checkPdf` from `worker/uploads/`, the caps of
   `START_FILE_LIMITS`, R2 key `start/<hash>/<id>` with metadata, refused before Send, hidden on previews (no bucket:
   answer a plain 503 line the browser turns into the email line). `files-done`: the "Files added" row and email.
7. `worker/site-start-owner.ts`: `GET /owner/start` (list by business from the bucket's `start/` prefix, drawn with
   the owner pages' colors and CSP pattern) and `GET /owner/start/file/<hash>/<id>` (download headers of spec
   section 9); `ownerFromRequest` and the editor rate limit on every request. One branch in `worker/index.ts` before
   `handleEditor`; all logic and tests live in the new module.
8. Tests (`worker/site-start*.test.ts`, mocked `fetch`, fake KV and the uploads' fake R2): every case listed in spec
   section 11. `worker/api.test.ts` gains the new prefix.
9. Docs: README ("The client questionnaire": routes, bindings, tabs, what a preview does), `docs/SECRETS.md` (no new
   secret; say so), AGENTS.md is the main session's.

## Builder S: the questions, the page and the screens

Files S owns: `src/content/start.ts`, `src/app/start/page.tsx`, `src/components/start/**`,
`src/components/hl/useTurnstile.ts` (the one word), `src/blocks/schema.ts` (the reserved address, with its test),
`src/lib/routes.ts` (`noindexRoutes`), `site.config.ts` (`extraHeaderBlocks` only: tell W before touching it, or
leave the block for the main session), `tests/a11y/start.spec.ts`, `docs/start-copy.md`.

1. Load the `human-touch-design` skill (and `frontend-design` if installed) before any screen.
2. `src/content/start.ts`: every screen of Grant's brief as `StartQuestions`, `version: 1`, his words exactly, each
   with its `label` and `brief` part; the gut picks' two or three style words; the sixteen reference sites under
   their eight flavors with one neutral line each (they could not be opened from this session: do not describe what
   you have not seen beyond what the flavor heading already says; list all sixteen in `docs/start-copy.md`); the six
   samples from `src/content/pages/demos.json` and `demos-previews.json`.
3. `src/app/start/page.tsx`: outside `(site)`, like `src/app/card/page.tsx`: `pageMetadata` with `noindex`, its own
   `<main id="main" tabIndex={-1}>`, the flow loaded as one client entry.
4. `src/components/start/`: `StartFlow` (state, saving, resume from `#k=` and `localStorage`, the save states),
   one component per screen kind of spec section 7, the progress marker, the chapter opening and closing moments, the
   review screen, the thanks screen and the files offer (one request per file, a tick or the refusal line per file,
   then `files-done`), and the drawn cards (`art` keys map to small SVG drawings built from the tokens; each pair is
   one mock page drawn two ways by one component with a style switch).
5. Every rule of spec section 7: the tag, Back, Skip and Next in reach, "No passwords here, please.", real radios,
   checkboxes and buttons, arrow keys in groups, focus to the new heading, 44 px targets, reduced motion.
6. `tests/a11y/start.spec.ts`, one file, mocked API with `page.route` (release held answers through a route, never a
   wait): axe on the welcome, one screen of each kind, the review and the files offer at 390 and 1440 wide; one walk
   answering only the four needed; one walk answering everything.
7. Screenshots at 390 x 844 and 1440 x 900 of the welcome, one screen of each kind, a chapter moment, the review, the
   thanks and the files offer, saved to the scratchpad folder the prompt names, for the main session's critique.

## The main session, after both report

Merge the two branches; `npm run check`; AGENTS.md (the new client components, the routes, the bindings, the Worker's
new import-free modules); the design critique from S's screenshots and one round of fixes; review-code, review-a11y
and review-security on the whole branch (the key handling and the file routes in particular); the production-build
comparison with `main` (only `/start` is new); `docs/STATUS.md`; the pull request, with every new word listed.
