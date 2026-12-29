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
