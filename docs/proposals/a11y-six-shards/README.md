# Proposal: six a11y shards

`ci.yml.proposed` replaces `.github/workflows/ci.yml` (owner-only path: Grant copies it in by hand). It splits the browser tests in six
groups in place of three. Every test still runs, each in exactly one group, behind the same required `a11y` check; no limit changes.

Why: this site runs about 1,940 browser tests, the template about 1,680. The first group no longer fits its
13 minutes: on #128 it was stopped twice on ordinary machines, 14 and 16 tests short, with none failed (24 December 2026).
Why six: the slow tests sit together at the start. From the times on GitHub, the longest group would take about 11.5 minutes with four
groups, 9 with five and 8 with six, which leaves room for a slow machine. The repo is public, so more machines cost nothing.

In Terminal, in this repo's folder, straight onto the branch of pull request #128, which then merges itself:

```bash
git fetch
git switch claude/build-12-followup
git pull
cp docs/proposals/a11y-six-shards/ci.yml.proposed .github/workflows/ci.yml
node .claude/hooks/selftest.mjs
git add .github/workflows/ci.yml
git commit -m "Run the browser tests in six groups"
git push
```

The selftest's last line must say `All N passed`. If #128 is already merged, do the same on a new branch and open a pull request.
