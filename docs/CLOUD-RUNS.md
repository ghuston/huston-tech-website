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
| `npx playwright test` (the a11y suite) | The repo's Playwright wants a newer Chromium build (1254) than the one preinstalled (1243). Set `PW_CHROME=/usr/bin/google-chrome`. `PW_PORT=<port>` gives each checkout its own preview server, so two worktrees can run the suite at once. `PW_NO_CAP=1` lifts the 13-minute cap on the whole run, for a shared machine. CI sets none of these and installs its own browser. |
| `npm run check:busy` (the busy owner, PROCESS rule 21) | Works, with the preinstalled Google Chrome. It picks free ports, so two can run at once. The copies go when it ends; `--keep` leaves them and prints their folders. `--stage checks` is what CI's `check` job runs, `--stage scans` what its second and fifth `a11y` shards run, one copy each; `--copy busy --find "npm run build"` names the publish that broke a check. |
| A second copy of the repo that builds | `makeCopy` in `scripts/site-copy.mjs`: about a second. It hard-links `node_modules`; a symlinked one does not build. |
| The editor's font | The editor is set in `system-ui`, the owner's own system font: Inter here, DejaVu Sans (wider, taller) on CI. On Linux `playwright.config.ts` starts the browser with `tests/a11y/ci-fonts.conf`, which makes it DejaVu Sans here too, so a layout that fits here fits on CI. |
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
- A worktree needs its own `npm ci`, or hard links to another's (`cp -al <checkout>/node_modules <worktree>/node_modules`, under a
  second, when both have the same lockfile). A symlinked `node_modules` fails the build: Turbopack will not resolve `next` through a
  link outside the worktree.
- A subagent in a worktree cannot write files into the main checkout's git-ignored folders, so its report goes in the
  scratchpad.
- Give each builder its own port (`PW_PORT` for the suite, `--port` for `npm run sim:owner`).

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
5. Compare the style sheet too. Tailwind reads `docs/` and `tests/`, so a style class name written in a plan, a spec or a test can reach visitors' CSS. Say what the style does in words instead.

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

## Lessons from a long run with many builders (build 12, 2026-12-22 and 23)

- **Usage runs out.** Seven builders at once emptied the five-hour allowance in one morning and stopped everything, the main session too. Keep to three or four builders at a time, start each on the model the brief names, and set a check-in (`send_later`) for five minutes after a reset. When told to pause: stop the builders, cancel the check-ins, and push every unpushed branch (and uncommitted work as a `git stash create` commit on a `backup/` branch) before stopping, since the container may be gone when the run resumes.
- **Worktrees cost memory.** A build in the main checkout reads into every worktree under `.claude/worktrees`; with fifteen of them it was killed (exit 137), and that also blocks a push, because the pre-push hook runs `npm run check` in the main checkout. Remove a builder's worktree as soon as it has reported (`git worktree remove --force`; the branch stays).
- **Auto-merge fires the moment the checks pass.** Push every follow-up before you queue it. A follow-up pushed seconds late lands on a merged branch and has to be carried into the next pull request.
- **CI is not this machine.** CI uses DejaVu Sans, records a Playwright trace and runs Playwright's own newer Chromium on a busier machine. Four failures came from that and none from chance: wider text overflowed a sheet; the trace recorder's own script was refused in a sandboxed frame and a test heard it; a test held an answer back with a fixed wait and the answer won the race; a page's start-up wrote the address back after the editor had cleaned it. Before a pull request, run the new specs once with `PW_TRACE=1` and without `--trace off`, and once under load (`--repeat-each=12`, 8 workers). In a spec, hold an answer back with a route you release, never with a wait.
- **CodeQL reads tests too.** A test that looked for a host name as a substring (`includes("cloudflare.com")`) failed the "Require code scanning results" rule. Parse the address with `new URL` and compare its parts.
- **The command guard reads the command as written.** A `git commit` or `git push` with a shell variable in it is blocked (the hook cannot resolve `$VAR`). Write those commands plainly, with the path spelled out.
- **One base build at a time.** Two builders rebuilding the comparison base at the same moment broke it (`next: not found`). Rebuild it once after each merge, behind a lock file, and have builders compare only against a base that is already built.
- **Only branch pushes go through.** A tag push is refused, and the Actions artifact host is not reachable: read a failed job's log with `gh api repos/<owner>/<repo>/actions/jobs/<id>/logs`, not its trace.
- **A message to a busy builder** moves its running command to the background. Send one only when it cannot wait.
- **Judge a simulated owner from the saved draft**, not from what it says: in the first round all three "did" a closed day by writing words in another place.
