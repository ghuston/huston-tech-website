# Where the run stood: older sections of the run's working note, unchanged

The note is `docs/superpowers/plans/2026-12-27-where-the-run-stands.md`.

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

## State at 06:50 UTC, 29 December (the newest; it replaces what stands above)

**The ask box as one conversation** (Grant's eight points of 28 December, word for word in the template's
`docs/superpowers/specs/2026-12-29-ask-conversation-design.md`; section 10's decisions win). Template first, then hustonlogic.com, before the film.

**Done since the last note:** Dylan's site's pull request 46 merged and deployed (everything off). The template's pull request 163 merged
(cbc90dc: stopped saves, limits that bend, the closest thing, Duplicate, the conversation's memory; reviewed, 21 faults found and fixed).
hustonlogic.com's pull request 148 is live: Ask AI at 60 asks a day and 300 a month (Grant: "Raise the limits").

| What | Branch | State |
| --- | --- | --- |
| The chat's screens | template `claude/b13-chat` (`wt/tpl-ask`) | builder 3; the first whole state stands (e758604); about 30 older browser specs still to move, Build it for me's place, pictures, docs |
| A section asked for at the very top goes second | template `claude/b13-chat-top` (c33451b) | done; builder 3 merges it |
| First-time-owner round | `wt/tpl-look`, scratchpad `live-owner/` (never pushed) | round 1 found the fault above and a fault of the test's own page; round 2 is running |
| The first half on hustonlogic.com | `claude/b13-bend-port` (`wt/hl-port`) | a builder is finishing; then designs that hold more photos for this site's own sections ("The two of us" first), pull request, look at the deploy |
| The screens on hustonlogic.com | after the template's second pull request | a second, small port |
| One real "Build it for me" | hustonlogic.com | waits for Grant's tap; watch the `big-ask` workflow |
| The film | hustonlogic.com `claude/b13-film` (524fefe) | on hold until the chat is live; then the final shoot, before 2 January or with a new week |
| Dylan's site | a new small pull request | a port of the chat, everything off |
| The jewelry site | a new pull request | last; everything off; never queued; payment, booking and price files unchanged |

**To look at in the port:** the speed check's copy of `/services` on hustonlogic.com passes with little to spare (0.85, 0.88 and 0.98 once).

Then the end of the run: `docs/STATUS.md` in all four repos and one summary for Grant.

## State at 12:15 UTC, 29 December (the newest; it replaces what stands above)

**The ask box as one conversation** (Grant's eight points of 28 December, word for word in the template's
`docs/superpowers/specs/2026-12-29-ask-conversation-design.md`; section 10's decisions win). Template first, then hustonlogic.com, before the film.

**Done since the last note:** hustonlogic.com's pull requests 149 (the first half of the conversation: Duplicate, limits that bend, stopped
saves) and 150 ("The two of us" holds three or four photos, no lone cards) are live. The template's 164 merged (each color swatch judged
once). The chat's screens are built (b4bc260: both browser projects and the full check pass). First-owner round 2 done, its faults fixed.
The run stood still from 09:50 to 12:02 UTC: a read of the live site's log waited for an approval. Do not wait on that again.

| What | Branch | State |
| --- | --- | --- |
| The chat's screens | template `claude/b13-chat` (b4bc260, `wt/tpl-ask`) | built; one review and first-owner round 3 are running; then fixes, merge main, full check, the second pull request |
| Quicker checks | template pull request 166 (`claude/quicker-checks`) | open and queued; hustonlogic.com takes it with the chat (its busy-owner session goes from 119 to 80 seconds; slow GitHub machines ran out of time three times) |
| The final proof round | `wt/tpl-look`, scratchpad `live-owner/` (never pushed) | three first-time owners, once the fixes are in |
| The screens on hustonlogic.com | a new branch from its main (7aff0ca) | a Sonnet port after the template's pull request; then look at the deploy and at the log |
| One real "Build it for me" | hustonlogic.com | waits for Grant's tap; watch the `big-ask` workflow |
| The film | hustonlogic.com `claude/b13-film` (524fefe) | on hold until the chat is live; then the final shoot, before 2 January or with a new week |
| Dylan's site | a new small pull request | a port of the chat, everything off |
| The jewelry site | a new pull request | last; everything off; never queued; payment, booking and price files unchanged |

**To look at in the port:** the speed check's copy of `/services` on hustonlogic.com passes with little to spare (0.85, 0.88 and 0.98 once).

Then the end of the run: `docs/STATUS.md` in all four repos and one summary for Grant.
