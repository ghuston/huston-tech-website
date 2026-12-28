import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { Eyebrow } from "@/components/hl/Eyebrow";
import { Glow } from "@/components/hl/Glow";
import { TryStack } from "@/components/hl/TryStack";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeHeroDefinition } from "./definition";

/**
 * Home's first screen. The h1 id is `hero-title` (anchor "hero"). In a build with try-it mode the main button opens the
 * editor on this page and the booking link sits beside it; without it the booking link is the main button and nothing
 * sits beside it, so the live site has no dead link while try-it is off.
 */
export function HomeHeroBlock({ content, primary, labelId }: BlockProps<ContentOf<typeof homeHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section aria-labelledby={labelId === undefined ? undefined : "hero-title"} className="relative">
      <Glow variant="green" className="-right-50 -top-30 md:-right-65" />
      <Container className="hl-hero-grid">
        <div className="hl-hero-text">
          <Eyebrow className="mb-4.5" mark={field("/eyebrow")}>{content.eyebrow}</Eyebrow>
          <Heading id="hero-title" className="font-ui text-hero font-bold text-balance">
            <span className="hl-rise block" {...field("/line1")}>
              {content.line1}
            </span>{" "}
            <span className="hl-rise hl-rise-2 mt-hero-nudge block font-voice text-hero-em font-normal italic leading-hero tracking-title text-rust" {...field("/line2")}>
              {content.line2}
            </span>
          </Heading>
          <p className="mt-6 max-w-hero-copy text-lede md:mt-6.5" {...field("/subhead")}>{content.subhead}</p>
          <p className="mt-3 max-w-hero-copy font-ui text-item font-semibold" {...field("/priceLine")}>{content.priceLine}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-1.5 md:mt-7 md:gap-y-2">
            {TRY_IT ? (
              <>
                <ActionLink action={content.cta} fallback="button" fullWidthOnMobile mark={field("/cta/label")} />
                <ActionLink action={content.link} fallback="link" mark={field("/link/label")} />
              </>
            ) : (
              <ActionLink action={content.link} fallback="button" fullWidthOnMobile mark={field("/link/label")} />
            )}
          </div>
          <p className="mt-4 text-small text-ink-2" {...field("/credit")}>{content.credit}</p>
        </div>
        <TryStack content={content.picture} />
      </Container>
    </section>
  );
}
