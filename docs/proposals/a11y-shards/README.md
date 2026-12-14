# Proposal: three a11y shards

`ci.yml.proposed` replaces `.github/workflows/ci.yml` (owner-only path: copy it in by hand, then run `node .claude/hooks/selftest.mjs`).
The suite is about 43 test-minutes, so one runner is at the 13 minute cap in `playwright.config.ts`. The proposal runs the same tests in three
shards (`--shard=N/3`, every test in exactly one) behind the same required `a11y` check: a small `a11y` job that needs the shards and fails unless all passed.
Its `if: ${{ !cancelled() }}` makes a failed shard report a failure rather than a skipped (passing) check. Only `ci.yml` changes; the ruleset keeps its four names.
