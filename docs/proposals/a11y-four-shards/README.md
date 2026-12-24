# Proposal: four a11y shards

`ci.yml.proposed` replaces `.github/workflows/ci.yml` (owner-only path: Grant copies it in by hand). It splits the browser tests in four
groups in place of three. Every test still runs, each in exactly one group, behind the same required `a11y` check; no limit changes.

Why: this site runs about 1,940 browser tests, the template about 1,680. On an ordinary GitHub machine a group takes 10 to 12 minutes; the
limit is 13. On a slow machine (one ran at half speed on #127) a group runs out of time and needs a rerun.

In Terminal, in this repo's folder, on a new branch: `cp docs/proposals/a11y-four-shards/ci.yml.proposed .github/workflows/ci.yml`, then
`node .claude/hooks/selftest.mjs` (last line: All passed), commit, push, open a pull request.
