import { Hero } from "@/components/hl/Hero";
import { HeroStack } from "@/components/hl/HeroStack";
import { resolveHref } from "@/blocks/links";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeHeroDefinition } from "./definition";

/** Home's first screen. Hero draws its own section and glow; the h1 id is `hero-title` (anchor "hero"). */
export function HomeHeroBlock({ content, primary }: BlockProps<ContentOf<typeof homeHeroDefinition.fields>>) {
  const { stack, ...words } = content;
  const resolved = { ...words, cta: { ...words.cta, href: resolveHref(words.cta.href) } };
  return <Hero content={resolved} pointer="" headingLevel={primary ? "h1" : "h2"} stack={<HeroStack content={stack} />} />;
}
