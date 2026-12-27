// A case study names its client quote by file name (src/site-blocks/case-studies). The owner may take a quote down and the page still
// stands without it (src/site-blocks/testimonials.ts); a name that has no file is a mistake, and the whole-site check says so.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sitePageProblems } from "../site-blocks/page-rules.ts";

const page = (testimonialId: string) => ({ file: "past-work.json", data: { path: "/past-work", blocks: [{ type: "case-studies", content: { studies: [{ testimonialId }] } }] } });
const quote = (slug: string, status: string) => ({ kind: "testimonials", slug, data: { status } });

test("a case study may name a quote that is live or taken down, in any case", () => {
  for (const status of ["live", "archived", "draft"]) assert.deepEqual(sitePageProblems([page("T1-example")], [quote("t1-example", status)]), []);
});

test("a case study that names a quote with no file is a problem, said once, with the page and the name", () => {
  const twice = page("t1-exmple");
  twice.data.blocks.push(...page("t1-exmple").data.blocks);
  assert.deepEqual(sitePageProblems([twice], [quote("t1-example", "live"), { kind: "team", slug: "t1-exmple", data: {} }]), [
    'src/content/pages/past-work.json: a case study names the client quote "t1-exmple", and the site has no quote with that name.',
  ]);
});
