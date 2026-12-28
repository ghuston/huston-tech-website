# Proposal: six a11y shards

`ci.yml.proposed` replaces `.github/workflows/ci.yml` (owner-only path: Grant copies it in by hand). It splits the browser tests in six
groups in place of three. Every test still runs, each in exactly one group, behind the same required `a11y` check; no limit changes.

Why: this site runs about 1,940 browser tests, the template about 1,680. The first group no longer fits its
13 minutes: on #128 a group was cut off in every run, 14 to 86 tests short, with no fault found (24 December 2026).
Why six: the slow tests sit together at the start. From the times on GitHub, the longest group would take about 11.5 minutes with four
groups, 9 with five and 8 with six, which leaves room for a slow machine. The repo is public, so more machines cost nothing.

**Applied (December 2026). Kept as a record: don't copy `ci.yml.proposed` over `.github/workflows/ci.yml` again**, because the
site's own file has changed since. The same go also copied the three review agents (`docs/proposals/build-12-agents/`).
