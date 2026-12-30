# Status

This is the repo's status page. Business priorities live in the Google Doc "00 Huston Logic: Source of Truth", which links
here. Update it in place at the end of every run; do not create dated handoff files. Task list for autonomous runs:
`docs/PLAN.md`. Rules: CLAUDE.md and `docs/PROCESS.md`. Older history: `docs/history/STATUS-history.md`.

## Current state

Updated 2026-12-29, the end of build 13 (see Last run). What was here before is in `docs/history/STATUS-history.md`, "Moved out of STATUS.md on 2026-12-29".

- **Live:** hustonlogic.com serves `main`; `https://hustonlogic.com/site-version.json` names the commit. Everything through #153 is live (Cloudflare's build of `d83c3f3` finished 22:11 UTC on 29 December); #154 changes only a test and this page.
- **The editor, uploads, Edit mode and its ask box are on** (Grant's own accounts, 19 December). The try-it demo is on for everyone; its own AI is off.
- **At the template's newest code (its #171):** Edit mode builds 12 and 13. On here: the ask box, photos, the quick questions (US), Build it for me (2 a month). Off: reviews, `timed.rebuild`, catalog editing, the demo's own AI, every `motion` option.
- **The ask box is a chat** (#152): always there on every editing screen, with photos and the microphone; messages and answers stay in order through closing, switching pages and a failed answer (**Try again**); **Start over** clears it and keeps the changes. A full section takes a design that holds more, or a second section takes the rest; what cannot be done is answered with what can; **Duplicate**; no save or press is lost.
- **Home and the Websites page show one film** (#151), 41 seconds, in place of the two videos: it plays once, without sound, when it comes into view, with Pause, Play again and Sound on; still and silent for visitors who ask for less motion. Its music stays (Grant, 29 December). It shows the editor of 28 December, before the chat. The Worker sends its files in parts, because Safari asks for parts.
- **A draft saved before the port still opens** (a test opens one written by the old version); one that can't be read is set aside with a plain message, never lost silently.
- **This site's own sections** carry plain owner words and marks for the Add and price taps; a sweep of every label on screen passes with no exceptions (`tests/a11y/taps/words-sweep-site.spec.ts`).
- **The six sample sites** each open at `/demos/<id>?try-it` and have a "Try editing this site" button, a photo, opening hours, their own Quick changes and lists to add to; all but the engineering firm show prices you can tap. `docs/demos.md`.
- **Taps at 390 wide** (`tests/a11y/tap-budgets-sites.spec.ts`): jobs 1 to 7 within budget wherever the page has the thing, on Home and all six samples; a closed day is 3 taps from Quick changes, or one typed sentence. Home shows no hours, no price field and no announcement until you add one.
- **The client questionnaire is at `/start`** (27 December; README, "The client questionnaire"): not linked from any page and not indexed. A new client taps through it on a phone, their answers save as they go under a private link, and Send gives you a design brief by email and a row in the Sheet. No account and no AI. Nothing has run against the real Sheet, mail or bucket yet: see Needs Grant.
- **Edit mode build 13, the taps** (28 December; the template's #156): add a button and choose where it goes, **Your menu**, **Format**, **Send to a person** (you get a copy by email), and **Build it for me**, on at 2 a month and set up since 28 December (F, done).
- **Ask for anything** (28 December; the template's #157): one sentence can ask for whatever can be tapped, several changes at once; it says them back before making them, and asks on a sample page stay on that sample.
- **Ask AI's limits on this site are 60 asks a day and 300 a month** (Grant, 28 December; before, 30 and 100). A small ask costs about a quarter of a cent, so a full month of small asks is under $1; one spent on bigger asks (5 each, about 4 cents) is about $2.40.
- **What is in the code and off:** owner-built forms, tracking tags, catalog and quotes, payments (Stripe or PayPal), gift cards, booking.
- **CI:** the `a11y` suite runs in six groups behind the same required `a11y` check. Dependabot #129 and #130 are merged. **Process:** `docs/PROCESS.md` follows the template at its #167.
- **An owner's own edit can no longer fail the checks because a test expected the old words** (27 December; site-template #149). A new test makes every kind of owner edit in a copy of the site and runs the tests on it. The same work found that taking out a review that a case study quotes stopped the whole site from building; the page now leaves that quote out. Home's parts can be taken out, hidden and moved without failing the tests. "Why hire me" can be hidden or moved, but taken out only once the link on Business apps is changed; the editor now says that (site-template #150 and #151).
- **Photos:** all 42 slots placed, sources in `docs/photo-log.md`. One waits: `websites/phone-at-the-counter` (R5). **Blog:** four posts.
- **Queued, not fixed (template first):** a publish makes one more GitHub call for each uploaded photo it places; 12 new photos in one publish use the whole 25-call budget.

## Needs Grant

In order:

- **0. Ten minutes on your iPhone.** (1) `https://hustonlogic.com`: the film starts by itself with no sound; **Pause**, **Sound on**, **Play again**. (2) `https://hustonlogic.com/owner`, **Edit this site**: send "make the headline shorter", then "no, the other one was better". (3) The picture button, a photo from your phone, "put this in a new section about our work", then "move it higher". (4) The microphone: say one sentence. (5) Tap a section, three dots, **Duplicate**; then type "undo that". (6) Close the chat, open it: your messages are there. **Start over**. (7) Make a small change, press **Publish**, then **See it as visitors will**, tap a link to another page, then **Back to editing**. (8) **Publish** it and see it live in about 20 minutes. No test here could prove the iPhone's keyboard, microphone, photo chooser or Safari's film player.
- **00. Read "Needs your eyes"** on #147 to #152 (AGENTS.md, `wrangler.jsonc`, `package.json`), and every changed word on Home listed in #151.
- **A. The samples on your phone,** in a **private window** (signed in, you would get your real editor): `https://hustonlogic.com/demos/bakery?try-it`, then the other five.
- **B. Done** on 24 December (#132): the three review agents and the six test groups are in place.
- **C. Done:** the account is on Workers Paid (28 December).
- **D. So an announcement or a day off comes down by itself** (today it comes down at your next publish, and the editor says so; both test owners stumbled on that): Cloudflare, Workers & Pages, `huston-site`, Settings, Builds, **Deploy hooks**, name "Ended things", branch `main`; then `npx wrangler secret put REBUILD_HOOK_URL` with that address; then ask a run to set `business.timeZone` and `timed.rebuild: true` (docs/EDITING.md, "Hours, closures and announcements").

- **E. The client questionnaire at `/start`, in order.** (1) In the contact Sheet add two tabs, `Questionnaires` and `Questionnaires preview`, each with this header row: `Received (UTC) | Event | Business | Name | Email | Phone | Current site | Brief | Answers (JSON) | Version | Mode`. Until then Send still emails you the brief, and the email says the Sheet did not save it. (2) Walk it on your phone: open `https://hustonlogic.com/start`, fill the three boxes with your own email, tap through a few screens, close the tab, open the link from the email (your answers should be there), finish, **Send**, add one photo, then open `https://hustonlogic.com/owner/start` and download it. (3) Read every word in `docs/start-copy.md` (the screens, the link email, and one new line under "New, needs Grant's eye"). The sixteen reference sites in question 3b could not be opened from the cloud session (its network refuses them), so each line is exactly as you wrote it: check them yourself. (4) Approve a privacy sentence. Proposed: "If you fill in my client questionnaire, your answers and any files you add are stored with Cloudflare, which hosts this site, and sent to me by email and into my Google Sheet, so I can design your site. I use them for nothing else. Ask and I'll delete them." (5) Check the private bucket's expiry rule: Cloudflare, R2, `huston-site-uploads`, Settings, Object lifecycle rules. The set-up command in docs/EDITING.md names no folder, so the rule may cover the whole bucket and would delete questionnaire files after 31 days. It should apply to the prefix `inbox/` only.

- **F. Build it for me: the setup is done; one real build is left.** Ask for something no section here can do ("a section that shows our three packages side by side with a slider"), press **Build it for me**, and accept or drop the preview. None has run yet, so the time (about 20 minutes) and the cost ($2 to $5) are estimates.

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
- hustonlogic.com has the newest editor (build 13): asking for a change is a conversation that takes photos, whatever can be tapped can be asked for, and Build it for me makes a new section to accept or drop; anyone can try the editor on the site and its six samples, with nothing saved.
- hustonlogic.com is on the Workers Paid plan, with 60 asks a day and 300 a month; a full month costs about $1 to $2.40 of AI. The try-it demo's own AI is ready but off.
- On hustonlogic.com every button's words and destination, every list's items and the Home card stack's words can be changed by tapping.
- hustonlogic.com does not set the template's lead-source cookie until Grant decides on it and its privacy wording.
- Home shows one 41-second film of an owner changing their site by talking, tapping and typing, and three links that open the demo where each step starts.
- hustonlogic.com has a blog (four posts: why customers choose before they call, what a website should cost, showing up in AI answers, and how to choose between a builder and a built site) and six sample sites for made-up businesses at /demos (not indexed, nothing sent or charged), including a class-booking studio and a bakery; Insights is retired and its address goes to the blog.
- hustonlogic.com has a private client questionnaire at /start: a new client taps through it on a phone in about 10 minutes, and Grant gets a design brief by email and in his Sheet; no account and no AI.

## Last run: build 13 here, the questionnaire and the film (2026-12-27 to 29)

Part of an autonomous run over four repos, in the cloud. The main session planned, judged and merged; builders and test owners were subagents.
- **Merged:** #138 and #139 (an owner's edit cannot fail a check), #140 (the questionnaire), #141 to #144 (build 13: the taps, ask for anything), #145 (Build it for me's workflows), #146 (Ask AI answers again), #147 (easier the first time), #148 (your limits), #149 (Duplicate, limits that bend, saves that are not lost), #150 (roomier sections), #151 (the film) and #152 (the chat).
- **Faults you met, and their causes:** "The assistant could not be reached" was a request the AI service refuses (too many strict tools); lost saves were the Free plan's 10 milliseconds; "this section holds 2 photos" was a design with no bigger brother: now there is one.
- **Test owners:** the last round, three people on the finished chat, did every job with no hard dead end; the nine faults they found are fixed (the template's #167).
- **Then the last small editor fixes** (#153, the template's #169): **Undo** says in plain words what it did, a button you add looks like a real one at once, and you can hide or bring back a part of a page by typing its name. It also fixed the two small faults the chat port found. Visitors see no change.
- **Then "See it as visitors will"** (#155, the template's #171; Grant said yes on 29 December): with changes waiting, a button shows the page without the editor, before Publish. On your sample pages too. The editor also draws Home, How I work and Past work at their real height now: it had drawn some parts too tall (the template's #172).
- **Held by you:** the jewelry site and Dylan's site take this later.

| Measure | Value |
|---|---|
| Wall-clock time | 06:30 UTC 27 December to 29 December, with stops for usage limits |
| Pull requests | 15 merged here (#138 to #152), then #153 and #154 (a browser test that could fail by bad luck on a slow machine, and with it one of your own changes), then #155 |
| Time in checks | a full `npm run check` about 7 minutes and the browser suite about 30, before each pull request, side by side with the building; for #153 the full check, and 8 minutes of the editor's specs |
| Time waiting on CI | 9 to 45 minutes from open to merge; #140 waited a night for your four steps |
