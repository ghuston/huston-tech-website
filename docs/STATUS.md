# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-28 (the taps of build 13, and Needs Grant F); the rest is from 2026-12-24, the end of the build 12 port (see Last run). The page before that is in `docs/history/STATUS-history.md`, "Moved out of STATUS.md on 2026-12-24".

- **Live:** hustonlogic.com serves `main`; `https://hustonlogic.com/site-version.json` names the commit. The refresh (#125: two offers, the two of us, the new Home, `/business-apps`) and the call budget (#126) are live. Edit mode build 12 (#127) and its follow-up (#128) merged on 24 December and are live: `/site-version.json` names `1615066` (read 05:20 UTC).
- **The editor, uploads, Edit mode and its ask box are on** (Grant's own accounts, 19 December). The try-it demo is on for everyone; its own AI is off.
- **At the template's newest code (its #148):** Edit mode build 12. A tap types words at once; photos, prices, hours, days off and the announcement each have a short screen; **Quick changes** lists the jobs; lists are added to and moved on the page; the site asks one quick question at a time; **Publish** checks how the changes look first. On here: the questions (US). Off: reviews, `timed.rebuild`, catalog editing, big builds, the demo's AI, every `motion` option.
- **A draft saved before the port still opens** (a test opens one written by the old version); one that can't be read is set aside with a plain message, never lost silently.
- **This site's own sections** carry plain owner words and marks for the Add and price taps; a sweep of every label on screen passes with no exceptions (`tests/a11y/taps/words-sweep-site.spec.ts`).
- **The six sample sites** each open at `/demos/<id>?try-it` and have a "Try editing this site" button, a photo, opening hours, their own Quick changes and lists to add to; all but the engineering firm show prices you can tap. `docs/demos.md`.
- **Taps at 390 wide** (`tests/a11y/tap-budgets-sites.spec.ts`): jobs 1 to 7 within budget wherever the page has the thing, on Home and all six samples; a closed day is 3 taps from Quick changes, or one typed sentence. Home shows no hours, no price field and no announcement until you add one.
- **The client questionnaire is at `/start`** (27 December; README, "The client questionnaire"): not linked from any page and not indexed. A new client taps through it on a phone, their answers save as they go under a private link, and Send gives you a design brief by email and a row in the Sheet. No account and no AI. Nothing has run against the real Sheet, mail or bucket yet: see Needs Grant.
- **Edit mode build 13, the taps** (28 December; the template's #156): add a button and choose where it goes, **Your menu**, **Format**, **Send to a person** (you get a copy by email), and **Build it for me**, on at 2 a month and hidden until F below is done. Home's editor section has a "Try editing this site" button. The films on Home still say "credits"; the new film replaces them.
- **Ask for anything** (28 December; the template's #157): one sentence can ask for whatever can be tapped, several changes at once; it says them back before making them, and asks on a sample page stay on that sample.
- **Ask AI's limits on this site are 60 asks a day and 300 a month** (Grant, 28 December; before, 30 and 100). A small ask costs about a quarter of a cent, so a full month of small asks is under $1; one spent on bigger asks (5 each, about 4 cents) is about $2.40.
- **What is in the code and off:** owner-built forms, tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards, booking.
- **CI:** the `a11y` suite runs in six groups behind the same required `a11y` check. Dependabot #129 and #130 are merged. **Process:** `docs/PROCESS.md` follows the template at its #148.
- **An owner's own edit can no longer fail the checks because a test expected the old words** (27 December; site-template #149). A new test makes every kind of owner edit in a copy of the site and runs the tests on it. The same work found that taking out a review that a case study quotes stopped the whole site from building; the page now leaves that quote out. Home's parts can be taken out, hidden and moved without failing the tests. "Why hire me" can be hidden or moved, but taken out only once the link on Business apps is changed; the editor now says that (site-template #150 and #151).
- **Photos:** all 42 slots placed, sources in `docs/photo-log.md`. One waits: `websites/phone-at-the-counter` (R5). **Blog:** four posts.
- **Queued, not fixed (template first):** a publish makes one more GitHub call for each uploaded photo it places; 12 new photos in one publish use the whole 25-call budget.

## Needs Grant

In order:

- **Try publishing a change again.** Your test closure for January 1 (#137) was closed without going live, on Dec 27. Its checks had failed because our own tests expected an empty announcement; your change was fine, and the tests are fixed (#138). In Edit mode, make the closure (or any small change) again and press Publish. It should go live by itself in about 20 minutes.
- **A. Test it on your phone, in this order.** (1) The samples, in a **private window** (signed in, you would get your real editor instead of the demo): `https://hustonlogic.com/demos/bakery?try-it`, then the other five. (2) Your own site: `https://hustonlogic.com/owner`, **Edit this site**: answer the quick question, change the headline, press **Undo**. (3) One ask: tap the headline, **Ask**, type "make this shorter", **Send**; expect new words marked unpublished. If it says "could not be reached": Cloudflare, Workers & Pages, `huston-site`, Logs (Live), ask again, send Claude the `ask_no_answer` or `github_error` line.
- **B. Done** on 24 December (#132): the three review agents and the six test groups are in place.
- **C. Decide: Workers Paid ($5 a month for the account; docs/HOSTING.md, "Workers plan"), recommended.** An ask fits the Free plan's 50-call limit (16), but Free's CPU time and 1,000 KV writes a day are not measured here. Cloudflare dashboard, Billing.
- **D. So an announcement or a day off comes down by itself** (today it comes down at your next publish, and the editor says so; both test owners stumbled on that): Cloudflare, Workers & Pages, `huston-site`, Settings, Builds, **Deploy hooks**, name "Ended things", branch `main`; then `npx wrangler secret put REBUILD_HOOK_URL` with that address; then ask a run to set `business.timeZone` and `timed.rebuild: true` (docs/EDITING.md, "Hours, closures and announcements").

- **E. The client questionnaire at `/start`, in order.** (1) In the contact Sheet add two tabs, `Questionnaires` and `Questionnaires preview`, each with this header row: `Received (UTC) | Event | Business | Name | Email | Phone | Current site | Brief | Answers (JSON) | Version | Mode`. Until then Send still emails you the brief, and the email says the Sheet did not save it. (2) Walk it on your phone: open `https://hustonlogic.com/start`, fill the three boxes with your own email, tap through a few screens, close the tab, open the link from the email (your answers should be there), finish, **Send**, add one photo, then open `https://hustonlogic.com/owner/start` and download it. (3) Read every word in `docs/start-copy.md` (the screens, the link email, and one new line under "New, needs Grant's eye"). The sixteen reference sites in question 3b could not be opened from the cloud session (its network refuses them), so each line is exactly as you wrote it: check them yourself. (4) Approve a privacy sentence. Proposed: "If you fill in my client questionnaire, your answers and any files you add are stored with Cloudflare, which hosts this site, and sent to me by email and into my Google Sheet, so I can design your site. I use them for nothing else. Ask and I'll delete them." (5) Check the private bucket's expiry rule: Cloudflare, R2, `huston-site-uploads`, Settings, Object lifecycle rules. The set-up command in docs/EDITING.md names no folder, so the rule may cover the whole bucket and would delete questionnaire files after 31 days. It should apply to the prefix `inbox/` only.

- **F. Build it for me, about 10 minutes** (`docs/proposals/big-ask-files/README.md`, steps 1 to 5). (1) Anthropic: a workspace `Site builds` with a monthly spend limit (suggested $50) and a key. (2) GitHub, this repo, Settings, Secrets and variables, Actions: the secret `ANTHROPIC_API_KEY`. (3) The variables `EDITOR_BOT_LOGIN` = `huston-logic-editor[bot]` and `BIG_ASKS` = `on`. (4) Copy the three workflow files in and push. (5) Tell a run "pushed". A build costs about $2 to $5 (an estimate, not measured).

2. **Decide: lead-source capture.** The template sets a first-party cookie with where a visitor came from (ad, referrer)
   and adds it to every lead. It is left out here (no script, `/api/visit` is a 404). Turning it on needs privacy page
   wording, then a small PR (the root layout and `worker/api.ts`).
3. **Decide: `sameAs` in the homepage JSON-LD.** The template's search basics publish the social links (your LinkedIn)
   as the Organization's `sameAs`; AGENTS.md says no social profiles until confirmed, so the site's JSON-LD is unchanged.
4. **If not done yet:** make one random value (`openssl rand -base64 32`) and set it as `INTAKE_SECRET` in this repo
   (`npx wrangler secret put INTAKE_SECRET`) and in your Pipeline copy
   (`npx wrangler secret put INTAKE_SECRET -c .copies/<your-copy>/wrangler.jsonc`), send one real test through
   hustonlogic.com/contact (the email should say "Saved to: the Pipeline app"), then ask me to make it required.
5. **Optional, the editor:** the footer link "Site owner? Sign in" (`editor.signInLink: true`, `npm run sync:config`, PR); easier sign-in
   (Access application, session duration 1 month); connect Claude at `https://hustonlogic.com/mcp`, ask for one small change and an undo.
6. **The try-it demo's own AI: at most about $1.70 a month at its caps.** The code is ready and off. The key goes only into the `wrangler`
   prompt. Check the console's screen names as you go.
   1. Anthropic console: Settings, Workspaces, **Create workspace** `hustonlogic-try-it-demo`; its Limits: a **monthly spend limit of $3**.
   2. API keys, **Create key** in that workspace, name `try-it demo`; copy it once. In the repo folder:
      `npx wrangler secret put TRY_IT_ANTHROPIC_API_KEY`. Production only, never the preview `base-config` command.
   3. Approve a privacy sentence. Proposed: "If you try the editor demo and type an ask, your words and that page's words go to Anthropic, the
      company that makes the AI, to write the change. I don't keep them."
   4. Only after step 2 (on with no secret fails the deploy), ask a run: "turn on the demo AI" (`tryIt.ai.enabled`, `sync:config`, PR).
7. **Before the first owner-built form saves to the Sheet:** add tabs `Forms` and `Forms preview` to the contact Sheet,
   each with the header row `Received (UTC) | Form | Name | Email | Answers | Mode`. No new secret.
8. **Fill in `docs/VOICE-GUIDE.md`** (it still has the template's `[[...]]` items): the editor's AI reads it for new text.
9. **Copy still yours to approve** (live under your 13 December rule): the showcase words, the blog posts, `/demos` and the samples' words, the
   refresh's page-by-page list in #125. `src/content/handoff.json` (`plan`, `fee`) is blank for you. Older open choices:
   `docs/history/STATUS-history.md` (moved 2026-12-14 and 2026-12-24).
10. **Decide, from the refresh:** the client quotes stay a swipe row on phones; Home's blog section has no "Read the blog" link; A's desktop headline runs to four lines.
11. **Words outside the deck that still say one person or the old offers:** How I work's "Site Care ... care plan" paragraph (`how-i-work.json`), and "I design every page..." in two blog posts.
12. **Photos that would help:** each of you at work, one of Anaise designing, and `websites/phone-at-the-counter` (1600 x 1200, a hand holding a phone at a shop counter, no face); add `photoSlot` back to the care section of `services.json` once placed.
13. **Template follow-up:** the shared link check (`src/blocks/validate.ts`, `buildPageIndex`) does not know post addresses, so a post cannot link to another post. Change it in the template first, then port.

## For the master

- The site's two offers are Websites you can change yourself and Business apps set up for you (Zoho CRM and the apps around it; Pipeline is one item); a website is $750 right now, plus hosting from $17 a month.
- Huston Logic is presented as two people, Grant and Anaise Huston; Anaise does design, ads and quality checks.
- The new Home leads with the editor: a drawn phone visitors can type into, then the editor videos, the two offers, the sample sites and the two of us.
- hustonlogic.com form contacts go to the Pipeline app once the secret is set, with the Sheet as fallback.
- hustonlogic.com is built the template's way: pages are data files made of blocks, ready for owner editing by chat.
- hustonlogic.com has the newest editor (build 12): tap a thing and change it, a list of common jobs, hours and days off, and a check before publishing; anyone can try it on the site and its six sample sites, with nothing saved.
- The site editor, photo uploads, Edit mode and its ask box are on for hustonlogic.com; one ask now makes 16 outgoing calls instead of about 220, under the Workers Free plan's 50-call limit (Paid still recommended), and every failure says why in the log. The try-it demo's own AI is ready but off: 20 asks a day, 3 per visitor, at most about $1.70 a month at those caps.
- On hustonlogic.com every button's words and destination, every list's items and the Home card stack's words can be changed by tapping.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.
- Home's showcase shows the editor in two short edited videos, phone and computer, side by side in one sliding row, and three links that open the demo where each step starts.
- hustonlogic.com has a blog (four posts: why customers choose before they call, what a website should cost, showing up in AI answers, and how to choose between a builder and a built site) and six sample sites for made-up businesses at /demos (not indexed, nothing sent or charged), including a class-booking studio and a bakery; Insights is retired and its address goes to the blog.
- hustonlogic.com has a private client questionnaire at /start: a new client taps through it on a phone in about 10 minutes, and Grant gets a design brief by email and in his Sheet; no account and no AI.

## Last run: the template's build 12 ported here (2026-12-23 and 24)

Step 1 of an autonomous run over four repos, in the cloud: #127, and a small follow-up (#128) with the later template fixes. Opus led and reviewed; Sonnet and Opus builders did the port, the sample sites and the specs.
- **Ported:** everything the template had through its #148 (Edit mode build 12, #100 to #102, catalog editing, all off but the quick questions).
- **This site's own:** plain names and marks on its sections, the six samples' hours, prices and Quick changes, the "Try editing this site" button, fresh showcase videos and sample pictures.
- **Found here and fixed in the template first:** site-template #141 (a site's sections say which jobs they answer) and #142 (a signed-in owner on a sample page is not offered this site's hours, closures or contact details; "Tap to change" on a two-line headline). Later, from Dylan's site: #144 (the name beside a logo picture is typed) and #145 (the editor's rings show on a dark page); from the jewelry site: #148 (the demo's new page opens at its top).
- **Browser tests on GitHub:** the suite outgrew its 13-minute limit on this site's bigger pages. Fixed without touching a limit or a test's checks: recordings no longer film the screen (site-template #143), and the samples' sections have a showcase page of their own (`/blocks/samples`).
- **Test owners** (simulated, not technical, 390 wide): the bakery 7 of 7 jobs, Home 7 of 7, no wrong tap. Both noticed that a day off comes down only at the next publish (Needs Grant D).
- **Lines corrected in this file:** "Edit mode is off", the old port point (#105) and the finished phone checks; the old text is in the history file.
- **Reviews:** code (9 findings), accessibility (4), security (7): fixed, or left by ruling: the days-off list has no heading of its own (as in the template), and `site-organization.ts` stays unused here.

| Measure | Value |
|---|---|
| Wall-clock time | 3 hours 25 minutes, 22:46 to 02:11 UTC (#127 merged) |
| Commits | 36 |
| Time in checks | about 1 hour 30 minutes of machine time, side by side with the building |
| Time waiting on CI | about 28 minutes for the last push (one group rerun on a faster machine) |
