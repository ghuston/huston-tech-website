# Proposal: six a11y shards

`ci.yml.proposed` replaces `.github/workflows/ci.yml` (owner-only path: Grant copies it in by hand). It splits the browser tests in six
groups in place of three. Every test still runs, each in exactly one group, behind the same required `a11y` check; no limit changes.

Why: this site runs about 1,940 browser tests, the template about 1,680. The first group no longer fits its
13 minutes: on #128 a group was cut off in every run, 14 to 86 tests short, with no fault found (24 December 2026).
Why six: the slow tests sit together at the start. From the times on GitHub, the longest group would take about 11.5 minutes with four
groups, 9 with five and 8 with six, which leaves room for a slow machine. The repo is public, so more machines cost nothing.

In Terminal, in this repo's folder. It copies the three review agents (`docs/proposals/build-12-agents/`) in the same go:

```bash
git switch main
git pull
git switch -c chore/six-test-groups
cp docs/proposals/a11y-six-shards/ci.yml.proposed .github/workflows/ci.yml
cp docs/proposals/build-12-agents/review-a11y.md.proposed .claude/agents/review-a11y.md
cp docs/proposals/build-12-agents/review-code.md.proposed .claude/agents/review-code.md
cp docs/proposals/build-12-agents/review-security.md.proposed .claude/agents/review-security.md
node .claude/hooks/selftest.mjs
git add .github/workflows/ci.yml .claude/agents
git commit -m "Six test groups and the review agents"
git push -u origin chore/six-test-groups
gh pr create --title "Six test groups and the review agents" --body "Needs your eyes: none. Owner note: none"
gh pr merge --auto --squash
```

The selftest's last line must say `All N passed`. The last command only queues the merge: GitHub merges when every check is green.
