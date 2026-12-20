import { Hero } from "@/components/hl/Hero";
import { HeroStack } from "@/components/hl/HeroStack";
import { resolveHref } from "@/blocks/links";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeHeroDefinition } from "./definition";

/**
 * Home's first screen. Hero draws its own section and glow; the h1 id is `hero-title` (anchor "hero"). With try-it mode
 * the main button opens the editor and the booking link sits beside it; without it (a plain page would open instead) the
 * booking link is the main button and the second link is left out.
 */
export function HomeHeroBlock({ content, primary }: BlockProps<ContentOf<typeof homeHeroDefinition.fields>>) {
  const { stack, tryButton, bookLink, ...words } = content;
  const book = { ...bookLink, href: resolveHref(bookLink.href), pointer: "/bookLink" };
  const resolved = TRY_IT
    ? { ...words, button: { ...tryButton, href: resolveHref(tryButton.href), pointer: "/tryButton" }, link: book }
    : { ...words, button: book };
  return <Hero content={resolved} pointer="" headingLevel={primary ? "h1" : "h2"} stack={<HeroStack content={stack} />} />;
}
