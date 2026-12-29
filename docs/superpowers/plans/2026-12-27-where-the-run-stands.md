# Where the run stands (the four-repo run of 27 December 2026, started 07:22 UTC)

A working note for the run itself, so a stop for usage loses nothing. `docs/STATUS.md` is written once, at the end.
The run's design and its plans are in the template: huston-logic/site-template,
`docs/superpowers/specs/2026-12-27-edit-mode-build-13-design.md` and the plans beside it.

## Done here

- Pull request 137 (the owner's change of 26 December, an announcement that starts "Test:" and one closed day) is
  closed without merging, as the brief says. It must not go live.
- Requests 135 and 136 are closed as tests.
- The owner's change failed two checks, not one: `check` ("the shipped notice.json passes and shows nothing") and
  `a11y` in two of the six groups (`edit-mode-hours.spec.ts`, "where no page shows hours ...").
- The questionnaire at `/start` (step 2B): design, plan and shared shapes on `claude/start-questionnaire-1`.

## In flight (09:05 UTC)

Another session ("Template port across three client sites") merged pull request 138 here (the port of the template's
149: an owner's edit can no longer fail the checks) and is opening one more, `claude/home-can-be-rearranged`. This
run waits for that one before porting anything that touches `worker/editor` or `tests/a11y`.

| What | Branch | State |
| --- | --- | --- |
| The questionnaire at `/start` | `claude/start-questionnaire-1` | Worker side and screens built and merged; an integration pass (shapes, one end-to-end test), then the reviews and the pull request |

## Next, in order

1. The questionnaire: the three reviews; the production-build comparison; one pull request; auto-merge.
2. The port of the template's pull request 1 (an owner's change never fails a check): a snapshot of this site's
   content for the editor's tests, this site's own test fixes (the reading report lists ten in the unit tests and
   ten groups in the browser suite), this site's sections in the busy owner.
3. The port of build 13, this site's own sections (button rows, hiding, the format marks), the "Try editing this
   site" button on the showcase section.
4. The film, last in the whole run.

## Waiting for Grant (so far)

- The sixteen reference sites in the questionnaire's list could not be opened from this session (the network refuses
  them all): each line is kept as written, for him to look at.
- The private bucket's expiry rule may cover the whole bucket (the set-up command names no prefix), which would
  delete questionnaire files after 31 days: to check and scope to `inbox/`.

## 07:20 UTC, 28 December 2026

- Merged and deploying from `main`: #141 (part A: an owner's change cannot fail a check, a stopped change loses nothing) and #140 (the
  questionnaire at `/start`). Nothing is open. Grant's steps for the questionnaire are in `docs/STATUS.md`, Needs Grant, E.
- Next, first thing after the template's #156 merges: port only that (the taps, with Build it for me at 2 a month) here and tell Grant when
  it is live, with his setup list. Then ask for anything, then the film.
- The full order, the paused builders and the wake-up times are in the template's copy of this note, on its branch
  `claude/sharp-ramanujan-45ld2c`.

## State at 22:35 UTC, 28 December (older)

The weekly limit stopped the run from about 17:50 to 22:00 UTC; nothing was lost.

Grant's order: the proof round, the film, then Dylan's site and the jewelry site last. No pauses.

- **Live on hustonlogic.com:** the tap features and ask for anything (pull request 144, deploy checked). Grant has the Build it for me
  setup list; he has not yet said "pushed", so the one real build waits for him.
- **jewelry-creation-studios:** Grant merged 29 and 30 himself (live, deploy checked). Its `check` and `lighthouse` on main were red only
  for time and for Lighthouse's own recording fault; re-run once.
- **Proof round (template, `claude/b13-proof`):** every fault of round 1 is fixed, the full check passed at 3422f6c, the code is read. One
  owner is doing the failed jobs again; then its pull request, then its port to hustonlogic.com.
- **Phone copy (template, `claude/b13-phone-copy-main`, replaces `claude/b13-phone-copy`):** on today's main, with the lasting fix for the
  page scans that run out of time (each page is loaded once for all its scans). Its full check is running; then a pull request after the
  proof one.
- **The film (huston-tech-website, `claude/b13-film`):** three rounds of critique done; the player on Home is built and checked. Left: the
  port of the proof fixes, then the final shoot (`npm run film -- --place`, before 2 January), one commit of the films, the three
  reviews, the pull request. The film files are not in git yet, so that branch must not be merged before.
- **After those:** structural-integrity-engineering 46 (one port with everything above, everything off), then jewelry-creation-studios
  (a new pull request, never queued), then STATUS in all four repos and the summary.

## State at 00:30 UTC, 29 December (the newest; it replaces what stands above)

**Ask AI on hustonlogic.com is down, and its fix comes before everything else.**
- Seen in the live log for Grant's two asks (28 December, 22:45 and 22:53 UTC): `ask_no_answer`, status 400,
  `invalid_request_error`. Not the spend limit (Grant says so), the key or a timeout.
- Very likely cause, not proven: the first call sent 18 strict tools with 79 keys, more than the API will compile.
  Certain second fault: Build of a medium ask forced a tool on a model that never takes that.
- Fix: template branch `claude/b13-ask-reach`; here pull request 146 (queued). Proof is Grant's first ask
  after the deploy; the log is read right after it (Cloudflare, reading only).

**Done since the last note:** the template's 159 (the proof round) and 160 (a phone copy of an owner's photo; page scans that load
each page once) are merged. hustonlogic.com's 145 (the three workflow files) is merged and `big-ask-ready` is green.

| What | Branch | State |
| --- | --- | --- |
| Ask AI fix, template | `claude/b13-ask-reach` | merged with main; its full check is running; then a pull request, queued |
| Ask AI fix, hustonlogic.com | pull request 146 | queued; then look at the deploy, not only the merge |
| A long answer has room on a phone | template `claude/b13-answer-room` | a builder; the fault was found by the port below |
| Port of the proof round and the phone copy | hustonlogic.com `claude/b13-proof` | built (ed65549); one browser test waits for the fix above; then merge main in, a pull request |
| One real "Build it for me" | hustonlogic.com | Grant's tap, only after an ask has worked |
| The film | hustonlogic.com `claude/b13-film` | made; before the final shoot its kept answers are checked against the new request; then a pull request. Shoot before 2 January |
| Dylan's site | pull request 46 | one port of everything, off, pixel-identical; red on `lighthouse` until the phone copy is in |
| The jewelry site | a new pull request | last; everything off; never queued; payment, booking and price files unchanged |

Then the end of the run: `docs/STATUS.md` in all four repos and one summary for Grant.
