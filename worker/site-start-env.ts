import type { ContactEnv } from "./env.ts";

/** What the questionnaire's routes and owner page use (wrangler.jsonc). All optional: a preview has no storage. */
export type StartEnv = ContactEnv & {
  START_RATE_LIMIT?: RateLimit;
  START_KEYED_RATE_LIMIT?: RateLimit;
  /** The editor's private bucket. Questionnaire files live under `start/`, never under the upload inbox's `inbox/`. */
  UPLOADS?: R2Bucket;
  EDITOR_RATE_LIMIT?: RateLimit;
};
