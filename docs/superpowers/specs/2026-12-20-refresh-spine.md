# The December 2026 refresh: message spine

Written 2026-12-20 for the autonomous refresh run. Every page in scope (Home, the menus, Websites, Business apps,
About) follows this page. The words for each page are in `2026-12-20-refresh-copy-deck.md`, next to this file.

## The goal

A small-business owner on a phone understands in five seconds what we sell, believes real people are behind it, and
wants to try the editor or say hello.

## What the research found (2026-12-20)

- **Our own pages.** Home's first screen sold a sales follow-up app and never said "website". Every page said one
  person. The price sat in one paragraph on one page. The editor a visitor can try, the strongest thing on the site,
  was a small link half way down Home. Business apps had no page of their own.
- **Five other sellers** (three of websites, two of CRM setup; read on 2026-12-20). Most website sellers put a price
  in the first screen. Almost none shows a named person. None lets a visitor try the product before signing up or
  booking a call. Both CRM sellers hide the price behind a call.
- **What we can honestly say that they cannot.** You can try the editor right now, on this page, with no sign-up.
  Two named people build it and answer. The price is on the page. Every change is checked before it goes live.
- **Our proof, strongest first.** The try-it editor and its two videos (it is the product). The price. The checks
  ("Five tries, five blocked" is true and can be shown). Six sample sites. Client quotes and survey figures (real
  names, but all from custom systems work, so they stand under business apps and are labeled as such). Case studies.
  The blog. There is no website client quote yet, and no sample monthly note to show.

## The headline idea

**A website you can change yourself, looked after by two real people.**

The first half is the offer no competitor shows. The second half is the people. Home's headline says exactly that, in
the site's two voices:

> A website you can change yourself.
> *Looked after by two real people.*

Under it: how it works in one breath (built fast with AI, changed by tapping or talking, hosted, every change checked,
a real person answers), then the price, then one button that opens the editor on the page itself.

## The second offer

**Business apps set up for you.** It is the second door on Home and has its own page. Home describes it without a
product name: a CRM and the apps around it (projects, analytics, bookkeeping). The Business apps page names Zoho in
its body copy. Grant's own follow-up app (Pipeline) is one item on that page, not the lead, and leaves Home.

One plain line on the Websites page only: "We can set up and run your ads." No results are claimed.

## Where the two of us appear

| Place | What shows |
|---|---|
| Home, first screen | The headline's second line ("two real people") and the small credit "Grant and Anaise Huston" under the buttons. The picture is the editor at work (direction A, Grant's choice on 2026-12-20: a photo of us at the very top says nothing about what we sell). |
| Home, lower | Straight after the sample sites (after the two offers): one section with a small portrait of each, side by side, both names and who does what. It holds Home's single "we" sentence. |
| About | Both, by name, with photos. Anaise's portrait is the one under the letters "ANA". Her title, word for word: "Graphic designer, ads specialist, head of QA, Swiss army knife". What each does. The wider idea: the technical side of your business, handled by people you can actually reach. An "outside of work" part with the guitar photos. |
| Websites | The ads line ("we"), and who answers when something breaks. |
| Footer | The brand line names both: "Grant and Anaise Huston". |

Voice: "I" (Grant) for the work he does and the promises he makes. "We" only where it is literally both: About, the
ads line, and one sentence on Home. Never "our team".

## Proof order on Home

1. The two of us, in the first screen, with a photo.
2. The editor itself: a button in the first screen that opens it on this page.
3. The price, in the first screen and on the websites door.
4. Six sample sites.
5. One edit from start to finish (a drawn before and after), the two short videos, and the three "try it yourself" steps.
6. The checks every change passes ("Why hire me", "Five tries, five blocked").
7. What clients said, labeled "Custom systems, 2024 to 2025", with the survey figures and their small-sample note.

(This is the order after the judge's pick; the first draft of this page put the people last.)

## The menu

The header holds six links by rule (`MAX_HEADER_LINKS` in `src/blocks/validate.ts`, the template's limit).

- **Header:** Websites · Business apps · Sample sites · Blog · About · Say hello ↘
- **Footer:** Websites · Business apps · Sample sites · Past work · How I work · Blog · About · Contact (and Privacy)

Sample sites and Blog join the header (Grant). To stay inside six, How I work and Past work move to the footer only.
Past work stays one tap away from Home's proof section and from the Business apps page.

## What each page is for

- **Home:** the five-second pitch, try the editor, the two offers, proof, the two of us, say hello.
- **Websites** (`/services`): everything about offer 1. What you get, how you change it, how it is looked after, the
  price, the ads line, sample sites, questions.
- **Business apps** (`/business-apps`; `/systems` redirects here): offer 2. What I set up (Zoho CRM and the apps
  around it), how it goes, the Pipeline app as one item, past work as proof.
- **About:** the two of us and why, then Grant's story, then outside of work.

## Rules that hold

No invented clients, numbers, results or credentials. No AI app is named. No industry is named as a target market.
Never "compliant" and no promise of legal compliance. Zoho never in a hero, a headline or the menu. Prices exactly as
Grant gave them: a website is $750 right now, plus hosting from $17 a month. Testimonials render as stored, only on
their approved pages. Photos of people are only Grant's and Anaise's own; stock photos are atmosphere only (hands,
desks, counters, shopfronts) and show no stranger's face.

## Approaches: three Home directions, then a judge

All three use this spine and the same copy deck. They differ in what leads.

| Direction | Leads with | First screen | Risk |
|---|---|---|---|
| A, "Try it here" | The live try-it editor | A picture of the editor at work, and the videos and steps come second | People arrive late |
| B, "One edit, start to finish" | A before and after of one edit, with its checks | A drawn before and after: said, checked, live | More to read before the button |
| C, "The two of us" | The couple and the sample sites | A real photo of both in the first screen, sample sites second | A photo in the first screen costs load time |

Each is built on its own branch with a preview link. A judge that built none of them scores all three from
screenshots at 390 and 1440 against the five-second goal, the style guide, accessibility and honesty, picks one and
lists what to take from the other two. The pick and its reasons are recorded in `2026-12-20-home-directions-judgement.md`.

**The pick: C, "The two of us"** (31 of 40; A and B 27 each). Taken from A: the bold price line, the editor before the
two doors, and one link per sample card. Taken from B: the before-and-after picture of one edit, now in the editor
section, and the blog link inside the blog section.

## Judgment calls made in this run (for Grant to check)

- The header keeps six links, so How I work and Past work are footer links now.
- The price also shows on Home (it was on the Websites page only). Same words, same numbers.
- The page's address is `/business-apps`. The Websites page keeps its address, `/services`.
- Anaise is not added to the structured data (JSON-LD): the rule there allows a founder, and nothing says she is one.
- "Site Care (websites)" leaves the Websites page, because looking after the site is now part of hosting it.
- The note "Corner Loaf is a made-up shop." under the before-and-after picture is new. The judge asked for a visible
  note, and a placeholder would have stopped the live build.
- In the editor videos the retyped headline is now "Your site, changed by you." (it was "For the busywork").
- Home's lower "two of us" section shows a portrait of each, not the photo of both, which is in the first screen.
- The client quotes on a phone stay a row you swipe, as on the live site today. The judge would make them one column.
- Anaise's title is longer than the built-in team section allows, so About has its own "Who does what" section.
