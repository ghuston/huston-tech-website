# Hosting register

Rate-limit ids are explained below. This site's own setup is in the README ("Deploy to Cloudflare Workers").

## Rate-limit ids

Rate-limit bindings with the same `namespace_id` in one Cloudflare account share their counters, even across Workers
(Cloudflare docs, "Rate Limiting" binding). So every site has its own ids. They are two whole numbers written as
strings: `contact.rateLimitIds` `{ production, preview }` in `site.config.ts` (`npm run sync:config` copies them into
`wrangler.jsonc`). `npm run check:config` refuses a missing pair, a pair with the same number twice, and a site that
still uses the template's 1001 and 1002. The site editor has its own id, `editor.rateLimitId` in `site.config.ts`, a whole number written as a string. Once the editor is on, `npm run check:config` also refuses the template's 1003 on a real site.

Forms add no rate-limit id. Each form counts on the site's existing contact pair, with its own key per form, so one visitor gets the same limit on each form.

**To give a new site its ids:** take the next three free ids in the row marked "(next new site)" below (the first two for the contact form, the third for the editor), then add a row in the same PR.

| Site | Production | Preview | Editor | Notes |
|---|---|---|---|---|
| The site template | 1001 | 1002 | 1003 | Only for the template itself. A site made from it must change them. |
| Huston Logic (this site, hustonlogic.com, Worker `huston-site`) | 2101 | 2102 | 2103 | Taken. The editor is on, so its id is bound too. The client questionnaire at /start also takes 2104 to 2107 (below). |
| Dylan's site | 2201 | 2202 | 2203 (editor off) | Taken (the template's register, read 2026-12-11). |
| Pipeline app copies | picked at install | picked at install | | The Pipeline app picks its own ids when a copy is installed. Do not assign them here. |
| Jewelry Creation Studios | 2001 | 2002 | 2003 (editor off) | Taken (the template's register, read 2026-12-11). |
| (next new site) | 2004 | 2005 | 2006 | Next free ids. The contact form takes the first two, the editor the third. |

### The client questionnaire (this site only)

`/start` has its own two limits, `start.rateLimitIds` in `site.config.ts`. They are not used by any other site.

| Binding | Limit | Production | Preview |
|---|---|---|---|
| `START_RATE_LIMIT` (starting a questionnaire, per address) | 5 a minute | 2104 | 2105 |
| `START_KEYED_RATE_LIMIT` (saving, sending and files, per key and per address) | 40 a minute | 2106 | 2107 |

Other sites in the same Cloudflare account must not reuse 2101 to 2107. The template's copy of this register
(huston-logic/site-template `docs/HOSTING.md`) is the one to read before giving a new site its ids.

## Workers plan: every client site runs on Workers Paid

Every client site runs on the **Workers Paid plan** ($5 a month for the whole Cloudflare account, not per site). Do not
launch a client site on the Free plan.

**Why.** On the Free plan, one request to a Worker may make at most 50 calls to outside services (GitHub, the AI
provider, Stripe, Google, Resend) and 1,000 calls to Cloudflare's own services (KV, R2). The site editor and Edit mode read
the site from GitHub, so on a real site one ask can pass 50. On 2026-12-20 on hustonlogic.com, GitHub reads and the
assistant failed at random with "could not be reached" for exactly this reason. The Paid plan allows 10,000 outside calls
per request by default, and a longer CPU time. The editor now also keeps each request under 25 outside calls on a large
site (a 40-page test site), with room to spare, but the plan is still required. The Free plan also allows only 1,000 KV
writes a day for the whole account, and the editor keeps a copy of each site file in KV: the first read of a large site
writes about one key per file (about 120 on that test site), and every form, booking and ask counts in KV too.

The Free plan also stops a request after 10 ms of its own work. On 2026-12-29 on hustonlogic.com six ordinary saves in Edit mode were stopped
that way ("Worker exceeded CPU time limit" in the log; many take 200 ms or more). Paid allows 30 seconds. **After turning Paid on, deploy the
site once more:** a version from before the change keeps the old limit. Any merge into `main` does it.

Source: Cloudflare's [Workers limits page](https://developers.cloudflare.com/workers/platform/limits/).

This repo has no provision script. From the template's folder, `npm run provision -- --check ../huston-tech-website`
reports the account's plan (the template's `docs/PROVISION.md`, section 10). Choosing or changing the plan is done in the
Cloudflare dashboard (Billing), by Grant. It costs money, so no script or run ever does it.

## Upload storage and Images

Only a site with `editor.uploads.enabled` true has these (setup in [docs/EDITING.md](EDITING.md), steps h to l). This site has it on (bucket `huston-site-uploads`).

- **One private R2 bucket per site**, named `<workerName>-uploads` (`editor.uploads.bucket` in `site.config.ts`). Nothing
  is shared between sites, so one site's bug cannot reach another's files. Create it with `npx wrangler r2 bucket create`.
- **R2 is billed per Cloudflare account.** The free allowance is 10 GB-months of storage, 1 million writes and 10 million
  reads a month, for all sites together. Past that: $0.015 per GB-month, $4.50 per million writes and $0.36 per million
  reads. No egress fees. Each site's inbox is capped at 200 MB, so a full site costs at most $0.003 a month past the free tier.
- **Images is shared by the account.** The Free plan includes 5,000 unique transformations a month for all sites together.
  A photo takes 2 to 5, so that is about 1,000 to 2,500 photos a month. Past the limit the Free plan refuses and charges
  nothing. The paid plan is $0.50 per 1,000 beyond 5,000.
- **Workers**: uploads run on the Workers Paid plan every client site already needs ($5 a month in total, see above). No change.

The full cost note is in [docs/EDITING.md](EDITING.md), "What uploads cost".

## Offboarded sites

When a client site is moved out, add a row with the handover date and release the site's ids in the table above in the same PR.

| Site | Handover date | Ids released |
|---|---|---|
| (none yet) | | |
