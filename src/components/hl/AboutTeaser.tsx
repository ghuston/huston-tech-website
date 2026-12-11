import Image from "next/image";
import { InViewOnce } from "@/components/ui/InViewOnce";
import { siteConfig } from "@/content/site";
import { clientMarks, type FieldMark } from "@/edit-mode/markers";
import { fieldAt } from "./fieldAt";
import { Container } from "./Container";
import { RingWithDot } from "./Marks";
import { TextLink } from "./TextLink";

/**
 * The headshot slot (docs/STYLE-GUIDE.md §7.22): the photo sits inside the logo's ring, a disc at 82% of the ring's inner
 * diameter. The ring is decoration, so it is hidden from assistive technology. With `orbit` (the About teaser) the
 * rust dot travels the ring once when the slot comes into view (§9.4, `.hl-about-ring` in hl.css); elsewhere it is static.
 * Below the fold the photo lazy-loads; pass `eager` where it sits in the first screen (it also loads at high priority).
 */
export function RingHeadshot({
  className = "",
  eager = false,
  orbit = false,
  image = { src: "/images/grant-huston.webp", alt: siteConfig.headshotAlt },
  mark,
}: {
  className?: string;
  eager?: boolean;
  orbit?: boolean;
  /** The photo (a block's image field); the founder's headshot when omitted (the card page). */
  image?: { src: string; alt: string };
  /** Edit mode mark for the image field; it sits on the ring's box, and the editor finds the `img` inside. */
  mark?: FieldMark;
}) {
  const classes = `relative mx-auto aspect-square w-full ${className}`;
  const drawing = (
    <>
      <Image
        src={image.src}
        alt={image.alt}
        width={560}
        height={560}
        unoptimized
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        sizes="360px"
        className="absolute inset-headshot-gap size-headshot rounded-pill bg-silver-2 object-cover"
      />
      <RingWithDot
        className="absolute inset-0 size-full"
        ringColor="var(--hl-green)"
        dotColor="var(--hl-rust)"
        dotClassName={orbit ? "hl-about-dot" : undefined}
      />
    </>
  );

  return orbit ? (
    <InViewOnce className={`hl-about-ring ${classes}`} {...clientMarks(mark)}>{drawing}</InViewOnce>
  ) : (
    <div className={classes} {...mark}>{drawing}</div>
  );
}

type AboutTeaserProps = {
  heading: string;
  body: string;
  link: { label: string; href: string };
  /** The headshot (the block's image field). */
  photo: { src: string; alt: string };
  /** Edit mode: where heading, body and link sit in the block ("" for its own content). */
  pointer?: string;
};

/** About teaser (docs/STYLE-GUIDE.md §7.22): the headshot in the logo ring, a single-voice H2, one paragraph and a link. */
export function AboutTeaser({ heading, body, link, photo, pointer }: AboutTeaserProps) {
  return (
    <section aria-labelledby="about-teaser-title">
      <Container className="relative z-1 grid items-center gap-7 md:grid-cols-[260px_minmax(0,1fr)] md:gap-18">
        <RingHeadshot className="max-w-portrait md:max-w-none" orbit image={photo} mark={fieldAt(pointer, "/photo")} />
        <div className="max-w-about">
          <h2 id="about-teaser-title" className="font-ui text-h2 font-bold" {...fieldAt(pointer, "/heading")}>
            {heading}
          </h2>
          <p className="mt-4 text-body md:mt-4.5" {...fieldAt(pointer, "/body")}>
            {body}
          </p>
          <div className="mt-1 md:mt-2">
            <TextLink href={link.href} mark={fieldAt(pointer, "/link/label")}>{link.label}</TextLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
