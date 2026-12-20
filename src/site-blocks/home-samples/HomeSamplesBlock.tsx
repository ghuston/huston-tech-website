import Image from "next/image";
import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { HlLink } from "@/components/hl/HlLink";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeSamplesDefinition } from "./definition";

/** A sample's phone-sized picture ("-640.webp") has a full-size twin beside it for wide screens. */
function wideCopy(src: string): string {
  return src.endsWith("-640.webp") ? src.replace(/-640\.webp$/, ".webp") : src;
}

/**
 * Sample sites on Home: each sample is one card (the card is an object) holding the top of its page picture, its
 * name and its trade. The whole card is the link to that sample, so the name and trade are its link text.
 */
export function HomeSamplesBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof homeSamplesDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-24 md:scroll-mt-28">
      <Container>
        <div className="max-w-intro">
          <h2 id={headingId} className="font-ui text-h2 font-bold" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="mt-3 text-body md:mt-4" {...field("/line")}>
            {content.line}
          </p>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-3.5 md:mt-10 md:grid-cols-3 md:gap-6">
          {content.items.map((item, index) => (
            <li key={item.href}>
              <HlLink
                href={item.href}
                className="group flex h-full flex-col overflow-hidden rounded-card border border-hairline bg-white transition-shadow hover:shadow-lift focus-visible:shadow-lift"
              >
                <span className="relative block aspect-photo-4-3 w-full overflow-hidden bg-tint" {...field(`/items/${index}/image`)}>
                  <picture>
                    <source media="(min-width: 768px)" srcSet={wideCopy(item.image.src)} />
                    <Image src={item.image.src} alt={item.image.alt} fill unoptimized sizes="(min-width: 768px) 30vw, 50vw" className="object-cover object-top" />
                  </picture>
                </span>
                <span className="block px-3 pb-3.5 pt-3 md:px-4 md:pb-4">
                  <span className="block font-ui text-small font-semibold leading-snug md:text-chip" {...field(`/items/${index}/name`)}>
                    {item.name}
                  </span>
                  <span className="mt-1 block text-small leading-snug text-ink-2" {...field(`/items/${index}/trade`)}>
                    {item.trade}
                  </span>
                </span>
              </HlLink>
            </li>
          ))}
        </ul>
        <div className="mt-6 md:mt-8">
          <ActionLink action={content.link} fallback="link" mark={field("/link/label")} />
        </div>
      </Container>
    </section>
  );
}
