import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { Eyebrow } from "@/components/hl/Eyebrow";
import { Glow } from "@/components/hl/Glow";
import { DOT_PATH, RING_PATH } from "@/components/hl/Marks";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import { photoFile } from "@/lib/photo-files";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeHeroDefinition } from "./definition";

/**
 * Home's first screen, direction C "The two of us": the headline and pitch on the left, and a real photo of both owners
 * on the right inside the logo's ring (the dot travels into its gap once on load). On a phone the photo sits between the
 * headline and the pitch, wide, so both faces and the main button fit in the first 844px. The photo is the largest paint:
 * it is cut to its displayed size (a 700px copy for phones, a 960px copy for wide screens), has explicit dimensions, loads
 * at high priority and sits in a fixed-ratio box, so nothing shifts. The h1 id is `hero-title` (anchor "hero").
 * Without try-it mode the booking link is the main button and the second link is left out.
 */
export function HomeHeroBlock({ content, primary }: BlockProps<ContentOf<typeof homeHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  const file = photoFile(content.photo.src);
  const wide = file.small ?? { src: content.photo.src, width: file.width, height: file.height };
  const main = TRY_IT ? content.tryButton : content.bookButton;
  return (
    <section aria-labelledby="hero-title" className="relative">
      <Glow variant="green" className="-right-50 -top-30 md:-right-65" />
      <Container className="hl-duo-grid">
        <div className="hl-duo-head">
          <Eyebrow className="mb-4.5" mark={field("/eyebrow")}>{content.eyebrow}</Eyebrow>
          <Heading id="hero-title" className="font-ui text-hero font-bold text-balance">
            <span className="hl-rise block" {...field("/line1")}>
              {content.line1}
            </span>{" "}
            <span className="hl-rise hl-rise-2 mt-hero-nudge block font-voice text-hero-em font-normal italic leading-hero tracking-title text-rust hero-wide:whitespace-nowrap" {...field("/line2")}>
              {content.line2}
            </span>
          </Heading>
        </div>
        <figure className="hl-duo">
          <svg className="hl-ringbg" viewBox="-380.18 -380.18 760.36 760.36" aria-hidden="true">
            <g transform="translate(-766.97 -435.17)">
              <path className="hl-ring-r" d={RING_PATH} />
            </g>
            <g className="hl-orbit">
              <g transform="translate(-766.97 -435.17)">
                <path className="hl-ring-d" d={DOT_PATH} />
              </g>
            </g>
          </svg>
          <div className="hl-duo-photo" {...field("/photo")}>
            <picture>
              {file.phone ? <source media="(max-width: 1100px)" srcSet={file.phone.src} width={file.phone.width} height={file.phone.height} /> : null}
              <img src={wide.src} width={wide.width} height={wide.height} alt={content.photo.alt} loading="eager" fetchPriority="high" decoding="async" />
            </picture>
          </div>
          <figcaption className="hl-duo-caption">
            <b className="font-ui text-item font-semibold" {...field("/caption")}>{content.caption}</b>
            <span className="mt-0.5 block text-small leading-copy md:text-control" {...field("/captionLine")}>{content.captionLine}</span>
          </figcaption>
        </figure>
        <div className="hl-duo-body">
          <p className="max-w-hero-copy text-lede" {...field("/subhead")}>{content.subhead}</p>
          <p className="mt-3 max-w-hero-copy font-ui md:mt-4 text-control font-medium" {...field("/priceLine")}>{content.priceLine}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-1.5 md:mt-7.5 md:gap-y-2">
            <ActionLink action={main} fallback="button" fullWidthOnMobile mark={field(TRY_IT ? "/tryButton/label" : "/bookButton/label")} />
            {TRY_IT ? <ActionLink action={content.bookButton} fallback="link" mark={field("/bookButton/label")} /> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
