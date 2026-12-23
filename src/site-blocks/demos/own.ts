// What makes a sample site a business of its own (docs/demos.md, "A business of its own"): its details, its announcement and
// its Quick changes list, one file each in src/content/demos/<id>.json. Import-free apart from the settings and job rules, so
// the page, the build (scripts/finish-build.mjs) and the content check read it the same way.
import type { Context } from "../../blocks/validate.ts";
import { quickOrderProblems } from "../../edit-mode/capabilities.ts";
import { validateBusiness, type BusinessData } from "../../settings/business.ts";
import { validateNotice, type NoticeData } from "../../settings/notice.ts";

export const DEMO_OWN_DIR = "src/content/demos";

export type DemoOwn = {
  business: BusinessData;
  notice: NoticeData;
  /** The jobs of Quick changes that fit this kind of business, in order (ids from src/edit-mode/jobs.ts). */
  quick: string[];
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** A number set aside for made-up people: 555-0100 to 555-0199. */
const MADE_UP_PHONE = /555-01\d\d$/;

/** Why a sample site's own file is not acceptable, in plain words; empty when it is. */
export function demoOwnProblems(id: string, data: unknown, ctx: Context): string[] {
  const where = `demos/${id}.json`;
  if (!isRecord(data)) return [`${where}: the file must be an object with "business", "notice" and "quick".`];
  const out = Object.keys(data).filter((key) => !["business", "notice", "quick"].includes(key)).map((key) => `"${key}" is not one of its settings. It accepts: business, notice, quick.`);
  out.push(...validateBusiness(data.business, ctx), ...validateNotice(data.notice, ctx), ...quickOrderProblems({ jobs: data.quick }));
  if (isRecord(data.business)) {
    const { phone, hours, social, listings } = data.business;
    if (typeof phone !== "string" || !MADE_UP_PHONE.test(phone)) out.push('the phone number must be a made-up one, ending in 555-01 and two digits.');
    if (!isRecord(hours)) out.push("a sample site shows opening hours, so \"hours\" is required.");
    if ((Array.isArray(social) && social.length > 0) || (Array.isArray(listings) && listings.length > 0)) out.push("a made-up business has no social links or listings.");
  }
  return out.map((problem) => `${where}: ${problem}`);
}
