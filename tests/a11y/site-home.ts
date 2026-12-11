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
/** The block's title, which the review shows before the field's label. */
export const HOME_HERO_TITLE: string = homeHeroDefinition.title;
/** The /about headline. */
export const ABOUT_HEADLINE = `[data-block="${pageHeroDefinition.type}"] [data-hl-f="/title"]`;
