import type { ReactNode } from "react";
import { ActionLink } from "./ActionLink";
import { Container } from "./Container";
import { Eyebrow } from "./Eyebrow";
import { Glow } from "./Glow";
import { fieldAt } from "./fieldAt";

type Action = { label: string; href: string };

type HeroProps = {
  content: {
    eyebrow: string;
    line1: string;
    line2: string;
    subhead: string;
    priceLine: string;
    /** The main button. In a build without try-it mode it is the booking link and `link` is left out. */
    button: Action & { pointer: string };
    link?: Action & { pointer: string };
    credit: string;
  };
  /** The picture on the right (HeroStack). */
  stack: ReactNode;
  /** H1 for the page's own hero; the block showcase shows further heroes as H2. */
  headingLevel?: "h1" | "h2";
  /** Edit mode: the pointer of `content` in the block ("" for the block's own content); no marks when left out. */
  pointer?: string;
};

/**
 * The first screen (docs/STYLE-GUIDE.md §5, Revision 8): the eyebrow, H1 in two voices, the pitch, the price line, the
 * main button with a link beside it, a small credit, and the picture. Only the H1 lines animate in the text column (CSS
 * only, so a script error can never hide them). No images here: the H1 stays the largest paint.
 */
export function Hero({ content, stack, headingLevel = "h1", pointer }: HeroProps) {
  const Heading = headingLevel;
  return (
    <section aria-labelledby="hero-title" className="relative">
      <Glow variant="green" className="-right-50 -top-30 md:-right-65" />
      <Container className="hl-hero-grid">
        <div className="hl-hero-text">
          <Eyebrow className="mb-4.5" mark={fieldAt(pointer, "/eyebrow")}>{content.eyebrow}</Eyebrow>
          <Heading id="hero-title" className="font-ui text-hero font-bold text-balance">
            <span className="hl-rise block" {...fieldAt(pointer, "/line1")}>
              {content.line1}
            </span>{" "}
            <span className="hl-rise hl-rise-2 mt-hero-nudge block font-voice text-hero-em font-normal italic leading-hero tracking-title text-rust hero-wide:whitespace-nowrap" {...fieldAt(pointer, "/line2")}>
              {content.line2}
            </span>
          </Heading>
          <p className="mt-5 max-w-hero-copy text-lede md:mt-6.5" {...fieldAt(pointer, "/subhead")}>{content.subhead}</p>
          <p className="mt-3 max-w-hero-copy font-ui text-label font-semibold md:mt-4" {...fieldAt(pointer, "/priceLine")}>{content.priceLine}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-1 md:mt-7.5 md:gap-y-2">
            <ActionLink action={content.button} fallback="button" fullWidthOnMobile mark={fieldAt(pointer, `${content.button.pointer}/label`)} />
            {content.link ? <ActionLink action={content.link} fallback="link" mark={fieldAt(pointer, `${content.link.pointer}/label`)} /> : null}
          </div>
          <p className="mt-3 font-ui text-small font-medium text-ink-2 md:mt-4" {...fieldAt(pointer, "/credit")}>{content.credit}</p>
        </div>
        {stack}
      </Container>
    </section>
  );
}
