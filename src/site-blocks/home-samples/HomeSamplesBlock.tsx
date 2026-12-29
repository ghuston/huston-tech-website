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

/** The id in "/demos/<id>" or "/demos/<id>?try-it". */
function demoId(href: string): string {
  return href.replace(/^\/demos\//, "").replace(/[?#].*$/, "");
}

/**
 * Home's sample sites: each card is one link, held by the name (an h3) and stretched over the picture and the name; the picture is decoration and the trade is plain text under them. The pictures are
 * the top of each sample's page, made by `npm run demos:previews`; they load lazily, the phone copy first.
 */
export function HomeSamplesBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof homeSamplesDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-8">
      <Container>
        <div className="grid gap-x-12 gap-y-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
              {content.heading}
            </h2>
            <p className="mt-3 max-w-intro text-body" {...field("/line")}>
              {content.line}
            </p>
          </div>
          {content.link && (
            <div>
              <ActionLink action={content.link} fallback="link" mark={field("/link/label")} />
            </div>
          )}
        </div>
        <ul className="hl-pairs hl-samples mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
          {content.items.map((item, index) => {
            const preview = PREVIEWS[demoId(item.href)];
            return (
              <li key={index} className="hl-sample">
                {/* The link covers the picture and the name. The trade sits under it, outside the link, so it stays its own tap target in Edit mode. */}
                <div className="relative">
                  {preview ? (
                    <span className="hl-sample-pic block overflow-hidden rounded-card border border-ink/10 bg-white shadow-lift">
                      <picture>
                        <source media="(min-width: 1024px) and (min-resolution: 1.5dppx)" srcSet={preview.src} />
                        <Image src={preview.srcSmall} width={640} height={900} alt="" unoptimized loading="lazy" sizes="(min-width: 1024px) 390px, 50vw" className="block aspect-4/3 w-full object-cover object-top" />
                      </picture>
                    </span>
                  ) : null}
                  <h3 className="mt-3 font-ui text-control font-semibold leading-tight md:text-item" {...field(`/items/${index}/name`)}>
                    <HlLink href={item.href} className="hl-sample-link">
                      {item.name}
                    </HlLink>
                  </h3>
                </div>
                <p className="mt-1 text-small text-ink-2" {...field(`/items/${index}/trade`)}>
                  {item.trade}
                </p>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
