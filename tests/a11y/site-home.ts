// This site's pages as the template's Edit mode and try-it tests need them. The template's tests expect the library `hero`
// block (its `/title`) at the top of Home and /about; this site's Home starts with `home-hero` (its headline's first line
// is `/line1`) and /about with `page-hero` (`/title`). The specs read these instead of the template's selectors.
import { homeHeroDefinition } from "../../src/site-blocks/home-hero/definition";
import { pageHeroDefinition } from "../../src/site-blocks/page-hero/definition";

/** The Home headline's editable text (the first line of the two-voice headline). */
export const HOME_HEADLINE = '[data-block="home-hero"] [data-hl-f="/line1"]';
/** The same field as the ask box and try-it ask name it: block 0 of home.json. */
export const HOME_HEADLINE_POINTER = "/blocks/0/content/line1";
/** The field's label, which the editor gives the text it edits as its accessible name. */
export const HOME_HEADLINE_LABEL: string = homeHeroDefinition.fields.line1.label;
/** The /about headline. */
export const ABOUT_HEADLINE = `[data-block="${pageHeroDefinition.type}"] [data-hl-f="/title"]`;

// Edit mode's sheet names a tapped field by its kind: a heading (an h1 to h3, or a field called title, heading or headline) is
// "Headline" and offers Punchier, Shorter, Friendlier and Fix typos; the Home headline's first line is a span, so it is
// "Words" and offers three. The tests that need a headline-kind field on Home use the sample sites section's heading.
import { readFileSync } from "node:fs";
import { homeSamplesDefinition } from "../../src/site-blocks/home-samples/definition";

const homeBlocks: { type: string }[] = (JSON.parse(readFileSync("src/content/pages/home.json", "utf8")) as { blocks: { type: string }[] }).blocks;

/** The Home headline's tap sheet name (a span inside the h1, so not "Headline"). */
export const HOME_HEADLINE_SHEET = "Words";
/** A headline-kind field on Home: the heading of the sample sites section (home-samples). */
export const HOME_HEADING = `[data-block="${homeSamplesDefinition.type}"] [data-hl-f="/heading"]`;
export const HOME_HEADING_POINTER = `/blocks/${homeBlocks.findIndex((block) => block.type === homeSamplesDefinition.type)}/content/heading`;
export const HOME_HEADING_LABEL: string = homeSamplesDefinition.fields.heading.label;
/** What the sheet calls that heading's section ("In: ..." and "About: ..., in ..."). */
export const HOME_HEADING_SECTION: string = homeSamplesDefinition.title;
/** What the sheet calls Home's first section ("In: ..." and "About: ..., in ..."). */
export const HOME_HERO_SECTION: string = homeHeroDefinition.title;
/** The /about introduction (page-hero `/intro`), an optional line. */
export const ABOUT_INTRO = `[data-block="${pageHeroDefinition.type}"] [data-hl-f="/intro"]`;

/** A second section's heading on Home, for the specs that change two sections (the template's "highlights" block): the two-of-us section. */
export const HOME_ABOUT_HEADING = '[data-block="home-about"] [data-hl-f="/heading"]';
