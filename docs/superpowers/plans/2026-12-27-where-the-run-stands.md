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

## The run is finished (22:12 UTC, 29 December)

- **Live on hustonlogic.com:** everything of build 13, through its #153 (merge d83c3f3; Cloudflare built it at 22:11 UTC). The template has everything through #169; #170 is its status page only.
- **Held by Grant (29 December):** the ports to Dylan's site and to the jewelry site (its #32, docs only, is open for Grant to merge). Do not start them unasked; next for Dylan's: the template's #163, #164 and #166 to #169.
- **Left for Grant:** the iPhone walk and one real **Build it for me** (0 runs so far). Both are in hustonlogic.com's `docs/STATUS.md`, "Needs Grant".

### Before that, at 21:06 UTC


- **Live on hustonlogic.com:** the film (its #151) and the ask box as a conversation (its #152, merge b023b77; Cloudflare built it at 19:45). The template has everything through #168.
- **In work:** the last small faults a pretend owner found in the demo. Template pull request 169 (`claude/b13-last`, fe67bf8) is reviewed and queued. Its port to hustonlogic.com is being built on `claude/b13-last-port` (worktree `wt/hl-chat`, range 75c9fb5..fe67bf8); then its pull request, queued while its checks run, and a look at the deploy ("Workers Builds: huston-site").
- **Held by Grant (29 December):** the ports to Dylan's site (its #48 says so) and to the jewelry site (its #32 says so; open, for Grant to merge, never queued).
- **After that:** both STATUS pages, this note, and the final summary with the iPhone walk. Build it for me has had no real run yet.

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

## Added after the run (Grant's message of 29 December; finished 30 December, 02:33 UTC)

- **See it as visitors will**: the template's 171, and 172 (a site's own spacing drawn right in the editor); live on
  hustonlogic.com in its 155 (Workers Build success 02:32 UTC). 155 also shares the six browser shards evenly again.
- The jewelry site's stuck-payment alert is sent from its own address: its 33, merged by Grant and live.
- The film's music stays. Nothing is open from this run. Still on hold, at Grant's word: build 13's later parts for the
  jewelry site and Structural Integrity Engineering.
