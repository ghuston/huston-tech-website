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

## State at 16:55 UTC, 29 December (the newest; it replaces what stands above)

**Grant's decisions of 29 December (16:49 UTC):** the last cut of the film is fine and goes on the site as it is, with no new shoot; the
ports to the jewelry site and to Dylan's site wait ("maybe we do those later"). Do not start them unasked.

**The ask box as one conversation** (his eight points of 28 December, `docs/superpowers/specs/2026-12-29-ask-conversation-design.md` in the
template; section 10 wins) is built. The final round of three first-time owners had no hard dead end; the nine faults it found are fixed.

| What | Branch | State |
| --- | --- | --- |
| The chat in the template | pull request 167, `claude/b13-chat` (92d426c) | queued to merge behind its checks |
| The chat on hustonlogic.com | `claude/b13-chat-port` (`wt/hl-chat`) | two ranges in; the last (b2fb7dd..92d426c), the heavy checks and the pull request are under way; then queue, and look at the deploy ("Workers Builds: huston-site") |
| The film | hustonlogic.com `claude/b13-film` (`wt/hl-film`) | the cut of 28 December, 17:28 UTC; merge main, prove, open the pull request; then queue, and look at the deploy |
| One real "Build it for me" | hustonlogic.com | waits for Grant's tap; watch the `big-ask` workflow (0 runs so far) |
| Dylan's site | nothing open | held by Grant; it has the template through pull request 162; the next port is 163, 164, 166 and 167 |
| The jewelry site | nothing open but Dependabot's | held by Grant; payment, booking and price files stay unchanged when it comes; never queued |

**Small things for the template's next change:** `src/blocks/looks.test.ts` should cover a site's own sections; the design picker does not
say that two designs look the same on a phone; ask case T22 (the small model hides the newer of two galleries and does not ask). Needs Grant:
`docs/proposals/a11y-shards/ci.yml.proposed` (five browser shards; three are tight on a slow GitHub machine).

Then the end of the run: `docs/STATUS.md` in all four repos and one summary for Grant.
