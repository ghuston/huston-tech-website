# Secrets and settings for the forms and the site editor

Every secret and public setting the contact form, the other forms and the site editor use, in one place. **Names and places only,
never values.** The site owner sets every secret personally, in their own Terminal or in the Cloudflare and Google dashboards (two
exceptions, both unused while their settings are off: `ANTHROPIC_API_KEY`, the Edit mode ask box's key, and `TRY_IT_ANTHROPIC_API_KEY`,
the try-it demo ask's key, are Huston Logic's own, because Huston Logic pays for the AI). Claude, CI and the repo never see them, and
nothing here should be pasted into chat, a pull request, an issue or a log.

## Where a submission is saved on this site

The contact form (`worker/site-contact.ts`) and every other form (`POST /api/forms/<id>`, `worker/site-forms.ts`) save the same way:

1. **The Pipeline app** (`https://pipeline.hustonlogic.com/intake`), production only, while `INTAKE_SECRET` is set.
2. **The Google Sheet** when the app is not set up, did not take it, or the request is a preview. The Worker signs in to Google as
   a service account and writes through the Sheets API. The contact form writes the `Submissions` tab (previews: `Preview`);
   every other form writes the `Forms` tab (previews: `Forms preview`). The names are `contact.sheetTabs` in `site.config.ts`.
3. **The notification email** to the site's own address, always.

This site uses the service-account writer (`contact.sheetWriter` is `"service-account"`). The Apps Script writer in the template is
not used here; `docs/apps-script/contact-sheet.gs` is kept as reference only.

`wrangler.jsonc` lists four names under `secrets.required` (`RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `GOOGLE_SERVICE_ACCOUNT_KEY`,
`GOOGLE_SHEET_ID`), and a deploy fails while one is missing. `INTAKE_SECRET` is optional until Grant moves it into that list.

## Worker secrets

| Name | What it is | Needed by | Production | Preview |
| --- | --- | --- | --- | --- |
| `RESEND_API_KEY` | Resend API key, "Sending access" for the site's domain only. Sends the notification, the automatic reply and the download email. | Always | `npx wrangler secret put RESEND_API_KEY` | `npx wrangler preview base-config secret put RESEND_API_KEY` |
| `TURNSTILE_SECRET_KEY` | The secret key of the site's Cloudflare Turnstile widget. | Always | `npx wrangler secret put TURNSTILE_SECRET_KEY` | `npx wrangler preview base-config secret put TURNSTILE_SECRET_KEY` |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | The whole service-account JSON key file. | The Sheet (the fallback, and every preview) | `npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_KEY < path/to/key.json` | `npx wrangler preview base-config secret put GOOGLE_SERVICE_ACCOUNT_KEY < path/to/key.json` |
| `GOOGLE_SHEET_ID` | The Sheet ID (between `/d/` and `/edit` in its URL). | The Sheet | `npx wrangler secret put GOOGLE_SHEET_ID` | `npx wrangler preview base-config secret put GOOGLE_SHEET_ID` |
| `INTAKE_SECRET` | The shared secret the Worker sends to the Pipeline app in the `X-Intake-Secret` header. Make it long and random. Must be the same value as the app's copy of it. | The Pipeline app (production only) | `npx wrangler secret put INTAKE_SECRET` | Not used: a preview never posts to the app |
| `GITHUB_APP_PRIVATE_KEY` | The private key file (`.pem`) of the site's GitHub App, for the site editor. | Only when `editor.enabled` is true | `npx wrangler secret put GITHUB_APP_PRIVATE_KEY < path/to/key.pem` | Never: the editor is off on previews |
| `ANTHROPIC_API_KEY` | The Anthropic API key the ask box uses, from a workspace with a monthly spend limit. Set by Huston Logic. With it missing the ask box does not appear. | Only when `editor.editMode.ai.enabled` is true in `site.config.ts` | `npx wrangler secret put ANTHROPIC_API_KEY` | Never: the ask box is off on previews |
| `TRY_IT_ANTHROPIC_API_KEY` | The Anthropic API key the demo ask box in try-it mode uses, from its own workspace with its own monthly spend limit, separate from the owner's ask box key. Set by Huston Logic. With it missing the demo has no Ask button. | Only when `editor.editMode.tryIt.ai.enabled` is true in `site.config.ts` | `npx wrangler secret put TRY_IT_ANTHROPIC_API_KEY` | Never: the demo ask runs on the live site only |
| `STRIPE_SECRET_KEY` | The Stripe restricted key (`rk_live_...` in production, `rk_test_...` in previews), with only Checkout Sessions write, PaymentIntents write and Charges read, plus Customers write and Products write while `giftCardRedemption` is `true` (see [PAYMENTS.md](PAYMENTS.md), "Permissions the restricted key needs"). The Worker refuses a key whose mode does not match the site. | Only when `payments.provider` is `"stripe"` in `site.config.ts` | `npx wrangler secret put STRIPE_SECRET_KEY` | `npx wrangler preview base-config secret put STRIPE_SECRET_KEY` (a test key) |
| `STRIPE_WEBHOOK_SECRET` | The signing secret of the site's Stripe webhook endpoint (`whsec_...`), for `https://<site domain>/api/payments/stripe`. Test mode has its own endpoint and secret. | Only when `payments.provider` is `"stripe"` in `site.config.ts` | `npx wrangler secret put STRIPE_WEBHOOK_SECRET` | `npx wrangler preview base-config secret put STRIPE_WEBHOOK_SECRET` (the test endpoint's secret) |
| `PAYPAL_CLIENT_ID` | The client ID of the client's PayPal REST app: the Live app's in production, the Sandbox app's in previews. The Worker talks to live PayPal only in production and to the sandbox only in previews, so keys of the wrong kind are refused and nothing is made. | Only when `payments.provider` is `"paypal"` (then neither Stripe secret is used) | `npx wrangler secret put PAYPAL_CLIENT_ID` | `npx wrangler preview base-config secret put PAYPAL_CLIENT_ID` (the sandbox one) |
| `PAYPAL_CLIENT_SECRET` | The same app's secret. | As above | `npx wrangler secret put PAYPAL_CLIENT_SECRET` | `npx wrangler preview base-config secret put PAYPAL_CLIENT_SECRET` (the sandbox one) |
| `REBUILD_HOOK_URL` | **Optional.** The address of a Cloudflare Workers Builds deploy hook for the production branch (`https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/<id>`). Anyone who has it can start a build, so it is kept as a secret. The timer posts to it when an announcement, a day off or an event has ended, so it comes off the site on its own. | Only when `timed.rebuild` is true in `site.config.ts`; with it missing, ended things come down at the next publish | `npx wrangler secret put REBUILD_HOOK_URL` | Never: previews do not rebuild themselves |

`REBUILD_HOOK_URL` is never in the `secrets.required` list in `wrangler.jsonc`, so a site without it still deploys. To make the hook: Cloudflare dashboard, Workers & Pages, the site's Worker, Settings, Builds, Deploy Hooks; name it "Ended things" and pick the production branch. Then set the secret, set `timed: { rebuild: true }` in `site.config.ts` (it needs the business's own time zone), run `npm run sync:config` and open a pull request. The Connections page says "Connected" only when the timer would really use it (the setting is on and the address is a deploy hook, with nothing after the id), and never shows its value.

The email that reports a stopped change (docs/EDITING.md, "If a change is stopped") adds no secret: it is sent with `RESEND_API_KEY`. Where it goes, `editor.agencyEmail` in `site.config.ts`, is a setting, not a secret.

`ANTHROPIC_API_KEY` is the one secret the ask box adds (see [docs/EDITING.md](EDITING.md), "The ask box"). Set a monthly spending limit on the Anthropic workspace that holds it. That limit is the backstop to the code's credit caps.

`TRY_IT_ANTHROPIC_API_KEY` is the key for the demo ask box in try-it mode (see [docs/EDITING.md](EDITING.md), "Try-it mode"). It is a separate key in its own workspace, with its own monthly spending limit, so the demo has its own spend limit. Set that limit too.

Setup for payments is in [docs/PAYMENTS.md](PAYMENTS.md). Setup for booking, including its calendar, is in [docs/BOOKING.md](BOOKING.md).

`INTAKE_SECRET` is also set on the Pipeline app copy, with the same value. The Worker never sends it to a browser.

The monthly note (docs/TRACKING.md, "Reports for the monthly note") adds **no new secret name**. `npm run owner-note` reads a service account key from a file on Grant's Mac, named by the environment variable `GOOGLE_REPORTS_KEY_FILE`; the file stays outside every repo and is never printed. The Connections page checks the existing name `GOOGLE_SERVICE_ACCOUNT_KEY` by name only. The monthly counts use the editor's existing `EDITOR_KV` binding.

## Bindings (not secrets)

A binding is a resource that Cloudflare attaches to the Worker by name. Nothing is typed in for a binding, so it is not a secret.
The owner's uploads (docs/EDITING.md, "Uploads") add no secret. They add these two bindings, and `npm run sync:config` writes
both into `wrangler.jsonc` only when `editor.enabled` and `editor.uploads.enabled` are both `true`.

| Name | What it is | Needed by | Set by |
| --- | --- | --- | --- |
| `UPLOADS` | The site's private R2 bucket for the owner's upload inbox, named `<workerName>-uploads`. Not public, no custom domain. | `editor.uploads.enabled` | `npx wrangler r2 bucket create <workerName>-uploads`, then `npm run sync:config` (docs/EDITING.md, steps h and k) |
| `IMAGES` | The Cloudflare Images binding. The Worker uses it to turn uploaded photos into WebP, and to turn the logo into a PNG for the gift card certificate. It has no key. | `editor.uploads.enabled`, or `payments` set in `site.config.ts` (docs/PAYMENTS.md) | `npm run sync:config`. Images must be available on the account. |

Run each command from the repo folder. It asks for the value with hidden input, so the value never appears on screen or in your
shell history.

- **Previews do not share production secrets.** Set the same names for previews with the `preview base-config` commands, with the
  same values. A preview copies the base secrets **when it is created**, so set them before pushing a branch; later changes do not
  reach existing previews.
- To fix one existing preview, also set the secret on it: `npx wrangler preview secret put <NAME> --name <branch-name>` (this
  creates a new deployment of that preview).
- List names only, never values: `npx wrangler secret list` (production), `npx wrangler preview base-config secret list` (new
  previews), `npx wrangler preview secret list --name <branch-name>` (one preview).
- Each `secret put` creates a new production version (a row in Deployments). If it fails with "latest version of your Worker isn't
  currently deployed", use the dashboard instead: Workers & Pages, your Worker, Settings, Variables and Secrets.
- Previews write to the Sheet's `Preview` and `Forms preview` tabs and email only the site's own address, so preview secrets can be
  the same as production ones. A preview never posts to the Pipeline app.

## The Sheet's tabs

The Sheet is shared as Editor with the service account only. Forms add no new secret. Before the first other form can save to
the Sheet, add the two tabs `Forms` and `Forms preview` (the names are `contact.sheetTabs.forms` and `formsPreview` in
`site.config.ts`) with this header row in row 1 of each:

`Received (UTC) | Form | Name | Email | Answers | Mode`

The contact form's tabs `Submissions` and `Preview` are unchanged. Until the Pipeline app is connected (`INTAKE_SECRET` set), the
Sheet is the only place a form's answers are saved besides the email, so add the tabs before turning a form on.

## The client questionnaire (/start)

It adds **no new secret**. It uses `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `GOOGLE_SERVICE_ACCOUNT_KEY` and `GOOGLE_SHEET_ID`
as the contact form does, and the existing `EDITOR_KV` and `UPLOADS` bindings. Its Sheet tabs are `Questionnaires` and
`Questionnaires preview` (README, "The client questionnaire").

## Public settings (not secrets)

| Name | What it is | Where |
| --- | --- | --- |
| `contact.turnstileSiteKey` | The Turnstile widget's **site key**. It ships in the page, so it is public by design. The matching secret key is the Worker secret above. | `site.config.ts` |
| `NEXT_PUBLIC_SITE_URL` | The site's public address, used for canonical URLs, Open Graph, the sitemap and JSON-LD. A build variable, not a secret. | `.env.example` shows the name; set it in the Cloudflare build settings. Falls back to `domain.url` in `site.config.ts`. |
| `contact.rateLimitIds` | `{ production, preview }`, two whole numbers written as strings, unique per site in its Cloudflare account. Register them in `docs/HOSTING.md`. The other forms count on the same pair. | `site.config.ts`, then `npm run sync:config` |
| `contact.pipelineUrl` | The Pipeline app copy's `https` address (no path). Both the contact form and the other forms post to `<pipelineUrl>/intake`. | `site.config.ts` |
| `forms` | The caps for the forms an owner adds: `maxForms`, `maxFields`, `maxAnswerChars`, `maxBodyBytes`. | `site.config.ts` (owner-only: a chat change can never raise them) |

The site editor's other settings are not secrets. The App ID, the installation id, the Access team name and AUD tag, the KV namespace ids, the rate-limit id and the upload bucket name (`editor.uploads.bucket`) live in the `editor` block of `site.config.ts`. Setup is in [docs/EDITING.md](EDITING.md).

`NEXT_PUBLIC_*` variables are readable by anyone who visits the site. Never put a secret in one.

## Local testing values (published by Cloudflare, not secrets)

Cloudflare publishes Turnstile test keys. They are safe to use locally and to write in docs:

| Value | Meaning |
| --- | --- |
| Site key `1x00000000000000000000AA` | Always passes. The form uses it on localhost. |
| Secret key `1x0000000000000000000000000000000AA` | Always passes. Use as `TURNSTILE_SECRET_KEY` for `wrangler dev`. |
| Secret key `2x0000000000000000000000000000000AA` | Always fails. Use it to see the "couldn't verify" error. |

The README's "Local test of the Worker" section has the full `wrangler dev` command. In development mode the Worker sends no email
and writes no row, so the other secrets can be dummy values such as `x`.

## Never commit

- `.dev.vars` and `.dev.vars.*` (wrangler's local secrets file) and every `.env*` file except `.env.example`. They are git-ignored.
  If a command would stage one, stop.
- Service-account key files (`*.json` downloaded from Google Cloud), API keys, or the Pipeline app's shared secret.
- The GitHub App private key file (`*.pem`) downloaded from GitHub. Delete it once `GITHUB_APP_PRIVATE_KEY` is set.
- Real values in any doc, test, comment or pull request. Tests use obviously fake values and a mocked `fetch`.
- Anything sensitive in a `NEXT_PUBLIC_*` variable.

## GitHub Actions secret (not a Worker secret)

Only for "Build it for me" (docs/EDITING.md, that part; steps in `docs/proposals/big-ask-files/README.md`). It is on by default and stays hidden until this secret and the two variables beside it, `BIG_ASKS` and `EDITOR_BOT_LOGIN` (neither is secret), are there: `ANTHROPIC_API_KEY` as a repository secret on GitHub (Settings, Secrets and variables, Actions), from an Anthropic workspace of its own with a monthly spend limit. It has the same name as the ask box's Worker secret and is another key. The Worker never has it, and builds use no other new secret.
