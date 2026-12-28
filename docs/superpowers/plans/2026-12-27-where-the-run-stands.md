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
