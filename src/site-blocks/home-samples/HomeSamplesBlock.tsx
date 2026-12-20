import Image from "next/image";
import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { HlLink } from "@/components/hl/HlLink";
import { field } from "@/edit-mode/markers";
import previews from "@/content/demos-previews.json";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeSamplesDefinition } from "./definition";

type Preview = { src: string; width: number; height: number; srcSmall: string };
const PREVIEWS: Record<string, Preview | undefined> = previews;

/** The id in "/demos/<id>". */
function demoId(href: string): string {
  return href.replace(/^\/demos\//, "").replace(/[?#].*$/, "");
}

/**
 * Home's sample sites: a small card each (the top of the sample's page, its name and trade), the whole card one link
 * through the name's stretched `::after`. The picture sits in a fixed 4:5 box, so nothing shifts as files arrive.
 */
export function HomeSamplesBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof homeSamplesDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-24">
      <Container>
        <h2 id={headingId} className="font-ui text-h2 font-bold text-balance md:max-w-3xl" {...field("/heading")}>
          {content.heading}
        </h2>
        <p className="mt-4 max-w-intro text-body" {...field("/line")}>
          {content.line}
        </p>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 md:mt-10 md:grid-cols-3 md:gap-x-7 md:gap-y-10">
          {content.items.map((item, index) => {
            const preview = PREVIEWS[demoId(item.href)];
            return (
              <li key={item.href} className="group relative">
                <div className="aspect-photo-4-5 overflow-hidden rounded-card border border-ink/10 bg-tint shadow-lift">
                  {preview ? (
                    <picture>
                      <source media="(max-width: 767px)" srcSet={preview.srcSmall} />
                      <Image
                        src={preview.src}
                        width={preview.width}
                        height={preview.height}
                        alt={item.alt}
                        unoptimized
                        loading="lazy"
                        sizes="(min-width: 768px) 33vw, 50vw"
                        className="block h-full w-full object-cover object-top"
                      />
                    </picture>
                  ) : null}
                </div>
                <h3 className="mt-3 font-ui text-item font-semibold">
                  <HlLink
                    href={item.href}
                    className="text-ink after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-card"
                  >
                    <span {...field(`/items/${index}/name`)}>{item.name}</span>
                  </HlLink>
                </h3>
                <p className="mt-0.5 text-small text-ink-2" {...field(`/items/${index}/trade`)}>
                  {item.trade}
                </p>
              </li>
            );
          })}
        </ul>
        <div className="mt-8 md:mt-10">
          <ActionLink action={content.link} fallback="link" mark={field("/link/label")} />
        </div>
      </Container>
    </section>
  );
}
