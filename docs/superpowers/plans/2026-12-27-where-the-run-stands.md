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

## State at 02:00 UTC, 29 December (the newest; it replaces what stands above)

**The next piece is Grant's order of 28 December: the ask box as one conversation** (his eight points, word for word, are in the template's
`docs/superpowers/specs/2026-12-29-ask-conversation-design.md`, with fourteen decisions from a fresh read in section 10; the plan is
`2026-12-29-ask-conversation.md`, both on the template's branch `claude/b13-cut-off`). Template first, then hustonlogic.com, before the film.

**Done since the last note:** Ask AI works on hustonlogic.com (Grant: "It answered"; about 17 asks, about 4 cents). hustonlogic.com's 146 and 147 and
the template's 161 and 162 are merged. 147 was deployed at 01:54 UTC, after Grant turned Workers Paid on, so the 10 ms limit that cut off six of
his saves at 01:30 should be gone; his next edits will show it. He has been told that **Build it for me** is safe to press.

| What | Branch | State |
| --- | --- | --- |
| Stopped saves, limits that bend, Duplicate | template `claude/b13-bend` (`wt/tpl-bend`) | builder 1, working |
| The conversation on the Worker | template `claude/b13-chat-worker` (`wt/tpl-ask`) | builder 2, working; first a split commit on `claude/b13-cut-off`, which builder 1 then merges |
| The chat's screens | template `claude/b13-chat` | builder 3, after both |
| First-time-owner round (five leaning messages, a photo in the third) | template | after the screens; also F5 on hustonlogic.com's demo |
| The port, then a look at the deploy | hustonlogic.com | after the template's pull requests |
| One real "Build it for me" | hustonlogic.com | waits for Grant's tap; watch the `big-ask` workflow |
| The film | hustonlogic.com `claude/b13-film` (524fefe) | on hold until the chat is live; then new answers for its asks and the final shoot, before 2 January or with a new week |
| Dylan's site | pull request 46 | the port of everything up to the template's 740e34f, a builder is working; later a small port of the chat |
| The jewelry site | a new pull request | last; everything off; never queued; payment, booking and price files unchanged |

**Asked, not answered yet:** Ask AI's limits from 30 a day and 100 a month to 60 and 300 (his setting; do not change it without his yes).

Then the end of the run: `docs/STATUS.md` in all four repos and one summary for Grant.
