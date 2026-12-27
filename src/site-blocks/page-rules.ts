// What this site's own sections ask of the whole site, beside each field's own limits. validateSite (src/collections/site-validate.ts)
// runs it, so the build, `check:content` and the site editor judge a change the same way. Import-free apart from other shared modules.
import type { PageFile } from "../blocks/validate.ts";
import type { ItemFile } from "../collections/schema.ts";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Every `testimonialId` in a page's content, however deep. */
function quotesNamed(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(quotesNamed);
  if (!isRecord(value)) return [];
  return Object.entries(value).flatMap(([key, held]) => (key === "testimonialId" && typeof held === "string" ? [held] : quotesNamed(held)));
}

/**
 * A case study names its client quote by file name. A quote the owner took down (archived) is left off the page without a word, so a
 * name with no file at all would be too: that one is a mistake, and is said here.
 */
export function sitePageProblems(pages: readonly PageFile[], items: readonly ItemFile[]): string[] {
  const quotes = new Set(items.flatMap(({ kind, slug }) => (kind === "testimonials" ? [slug] : [])));
  return pages.flatMap(({ file, data }) =>
    [...new Set(quotesNamed(data))].filter((id) => !quotes.has(id.toLowerCase())).map((id) => `src/content/pages/${file}: a case study names the client quote "${id}", and the site has no quote with that name.`),
  );
}
