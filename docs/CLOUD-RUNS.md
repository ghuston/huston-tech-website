# Autonomous runs in a cloud session

How an autonomous run (CLAUDE.md, "Autonomous runs") works when it runs in a Claude Code cloud session instead of on
Grant's Mac. Copied from huston-logic/site-template `docs/CLOUD-RUNS.md` (written from its Edit mode run, 2026-12-10) and
corrected for this repo in the template catch-up run (2026-12-11). Where this differs from CLAUDE.md's Mac notes, this
file is for the cloud only; CLAUDE.md still wins on rules.

## What the session is

- A fresh Linux container with this repo cloned at `/home/user/huston-tech-website`, on a branch the session names
  (`claude/<words>`). The run pushes only to that branch, or to a new `claude/<topic>-<number>` branch for a second PR.
  Grant's laptop is not needed and is never reached.
- The container is thrown away after the session. Anything worth keeping is committed and pushed, or written to a doc.
- GitHub access is this repo only (`ghuston/huston-tech-website`). The public template, huston-logic/site-template, can
  be read with a plain `git clone --depth 1 https://github.com/huston-logic/site-template <scratchpad>/site-template`
  (read only; `git fetch --unshallow` for its history). The pipeline repo and client repos cannot be read.

## Start of a run

1. `npm ci` first: `node_modules` is not installed when the session starts (`eslint` is missing until then). It takes
   about 20 seconds. Node 22 and npm 10.9.9 are already there, the same as CI.
2. Read CLAUDE.md, AGENTS.md, `docs/PROCESS.md` and `docs/STATUS.md`, then the docs the brief names.
3. Note the start time (`date -u`) for the timing table.

## What works and what does not

| Thing | In the cloud session |
| --- | --- |
| `npm run check:fast`, `npm run check`, `npm run build` | Work. `check:fast` takes about 50 seconds here (about 1,950 Worker tests and 750 script tests). |
| Git hooks | Not installed: the owner batch's pre-commit and pre-push hooks live in the Mac's `.git/hooks`. Run `npm run check:fast` yourself before every commit and `npm run check` before the PR. Never use `--no-verify` on the Mac. |
| Browsers | Chromium (`/opt/pw-browsers`) and Google Chrome (`/usr/bin/google-chrome`) are preinstalled; never install another. |
| `npm run report:changes -- --all` | Works with the preinstalled Chromium. `--base-out` and `--head-out` take any built `out/` folder. |
| `npx playwright test` (the a11y suite) | The repo's Playwright may want a newer Chromium build than the one preinstalled. Run it through a throwaway config with `launchOptions.executablePath: "/usr/bin/google-chrome"` placed in the repo root (Playwright must resolve `@playwright/test`) and delete it before committing. CI installs its own browser. |
| `gh pr ...` and `gh issue ...` | Fail: GraphQL is refused. Use `gh api` REST calls (`repos/ghuston/huston-tech-website/pulls`, `.../check-runs`). |
| Queueing auto-merge | `gh api -X PUT repos/ghuston/huston-tech-website/pulls/<n>/ccr/auto_merge -f merge_method=squash`. If the repo's hook blocks it, leave the PR open and say "PR #N ready for auto-merge". |
| The preview link | Workers Builds posts it on the PR's commit as a check or status; read it with `gh api repos/ghuston/huston-tech-website/commits/<sha>/check-runs` (and `.../statuses`). |
| The repo's hooks (`.claude/hooks/`) | Run here too. They block `rm -r` after a `cd` (give the absolute path instead), any read or write of an owner-only path through Bash (use the Read and Grep tools to read), and they read `package.json` on every Bash call: a merge conflict left in `package.json` makes every Bash call fail until it is fixed with the Edit tool. |
| Owner-only paths (`.claude/**`, `.github/workflows/**`) | Cannot be changed. Write `<file>.proposed` to the scratchpad and list it; Grant copies it in on the Mac. Design so a run does not need one. |
| Accounts, secrets, DNS, real email, money | Never. Queue them under Needs Grant. |

## Porting from the template

- Fetch the template into this repo as a local ref only (`git fetch <clone> main:refs/template/main`); it is never
  pushed. Merge file by file with `git merge-file` (base: the template commit the site follows, ours: this site, theirs:
  the template's `main`). `git apply --3way` refuses the whole patch when one file this site deleted is missing.
- This site keeps its own contact form and forms route under site names (`worker/site-contact.ts`, `site-forms.ts`,
  `site-messages.ts`, `site-sheets.ts`), and keeps the template's Worker files identical under the template's names, so
  a port of those files is a plain copy. See AGENTS.md, `worker/`.

## Worktrees and subagents

- PROCESS rule 8 holds: Opus plans and reviews, Sonnet implements, Haiku writes docs. Give each subagent only the files it
  needs and a clear list of files it may not touch.
- Two implementers can work at once in separate git worktrees (the Agent tool's worktree isolation). Merge their branches
  into the session's branch afterwards and run `npm run check` on the result.
- A subagent's worktree starts from `main`, not from the session's branch: commit the shared contract first and tell the
  subagent to fast-forward its worktree to the branch before it starts.
- A worktree needs its own `npm ci`. A symlinked `node_modules` fails the build: Turbopack will not resolve `next` through
  a link outside the worktree.

## Proving "pixel-identical" and "nothing for visitors"

1. Make a worktree of `origin/main` in the scratchpad (`git worktree add <scratchpad>/base origin/main`), `npm ci`,
   `npm run build`, copy `out/` aside. That is the "before".
2. For a production build, prefix the build with `WORKERS_CI=1 WORKERS_CI_BRANCH=main` (what Workers Builds sets on the
   production branch) and copy that `out/` aside too. Compare every `out/**/*.html` byte for byte, after replacing Next's
   build id (`"b":"..."`), the `static/chunks/` and `static/media/` names and the font class names (`xxxxxx_variable`),
   which change on every build even of the same commit.
3. On the branch, build both ways, then `npm run report:changes -- --all --base-out <before-prod> --head-out <after-prod>
   --out <scratchpad>/report` and `node scripts/compare-screenshots.mjs <scratchpad>/report` (exact: every line must say
   `identical`). The route list has no 404 page, so shoot `/no-such-page` at 390 and 1440 wide separately.
4. "Nothing for Edit mode": the production `out/` has no `_try-it/` folder and no `data-hl-` attribute, `hl_edit` or
   `_try-it` text in any HTML or chunk. Local and GitHub CI builds always carry try-it mode, so the a11y job can test it.

## End of a run

1. One review pass on the whole branch (review-code, review-a11y, review-security), then the design critique from
   screenshots at 1440 and 390 wide.
2. Before saying a deploy is safe, run the build command the host really runs. On this site Workers Builds runs
   `npm run build:launch` on `main` (README, "Deploy to Cloudflare Workers"); a green `npm run build` says nothing about
   it (production deploys failed for that reason in December 2026). If the setting may have changed, ask Grant.
3. `npm run check`, push, open the PR with `gh api` (body starts with "Needs your eyes").
4. Watch the required checks (`check`, `a11y`, `lighthouse`, `dependency-review`) and CodeQL with
   `gh api repos/ghuston/huston-tech-website/commits/<sha>/check-runs` until every one is green (rule 18). Fix red
   checks at their cause; `lighthouse` failing with `NO_NAVSTART` is a trace hiccup: re-run the failed job
   (`gh api -X POST repos/ghuston/huston-tech-website/actions/runs/<run_id>/rerun-failed-jobs`).
5. Update `docs/STATUS.md` (with the timing table) and push it on the same branch.
