import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/hl/Button";
import { Container } from "@/components/hl/Container";
import { ArrowLabel } from "@/components/hl/Arrow";
import { HlLink } from "@/components/hl/HlLink";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import previews from "@/content/demos-previews.json";
import type { demosIndexDefinition } from "./definition";

type Preview = { src: string; width: number; height: number; srcSmall: string };
const PREVIEWS: Record<string, Preview | undefined> = previews;

/** The id in "/demos/<id>" or "/demos/<id>?try-it". */
function demoId(href: string): string {
  return href.replace(/^\/demos\//, "").replace(/[?#].*$/, "");
}

/** The index of the sample sites (docs/demos.md): each in a large browser frame holding a screenshot of its page (made by `npm run demos:previews`) that pans down on hover or focus, with its name, trade, a sentence, and a link to see it and one to try editing it (`?try-it`). */
export function DemosIndexBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof demosIndexDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-24 md:scroll-mt-28">
      <Container>
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <ul className="mt-10 flex flex-col gap-16 md:gap-24">
          {content.items.map((item, index) => {
            const id = demoId(item.see.href);
            const preview = PREVIEWS[id];
            return (
              <li key={item.name} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                {/* The words come first on a phone, so a sample's name and links lead and its screenshot follows. */}
                <div className={preview ? `lg:col-span-5 ${index % 2 === 1 ? "lg:order-1" : "lg:order-2"}` : "lg:col-span-12"}>
                  <h3 className="font-ui text-card-title font-bold" {...field(`/items/${index}/name`)}>
                    {item.name}
                  </h3>
                  <p className="mt-1 text-small text-ink-2" {...field(`/items/${index}/trade`)}>
                    {item.trade}
                  </p>
                  <p className="mt-4 text-control leading-list" {...field(`/items/${index}/blurb`)}>
                    {item.blurb}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <Button href={item.see.href} mark={field(`/items/${index}/see/label`)}>
                      {item.see.label}
                    </Button>
                    <HlLink
                      href={item.edit.href}
                      className="inline-flex min-h-13.5 items-center rounded-btn border border-ink/40 px-6 font-ui text-btn font-semibold text-ink"
                    >
                      <ArrowLabel mark={field(`/items/${index}/edit/label`)}>{item.edit.label}</ArrowLabel>
                    </HlLink>
                  </div>
                </div>
                {preview ? (
                  <div className={`lg:col-span-7 ${index % 2 === 1 ? "lg:order-2" : "lg:order-1"}`}>
                    <div className="demo-frame overflow-hidden rounded-card border border-ink/10 bg-white shadow-lift">
                      <div aria-hidden="true" className="flex items-center gap-3 border-b border-hairline bg-tint px-4 py-3">
                        <span className="flex gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-pill bg-hairline" />
                          <span className="h-2.5 w-2.5 rounded-pill bg-hairline" />
                          <span className="h-2.5 w-2.5 rounded-pill bg-hairline" />
                        </span>
                        <span className="min-w-0 flex-1 truncate rounded-pill bg-white px-4 py-1 text-small text-ink-2">{`/demos/${id}`}</span>
                      </div>
                      <Link href={item.see.href} aria-label={`See the ${item.name} sample site`} className="demo-pan relative block aspect-4/3 overflow-hidden bg-tint after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-6 after:bg-gradient-to-t after:from-white after:to-transparent md:aspect-video">
                        <span className="demo-pan__slide block">
                          <picture>
                            <source media="(max-width: 767px)" srcSet={preview.srcSmall} />
                            <Image
                              src={preview.src}
                              width={preview.width}
                              height={preview.height}
                              alt={`Screenshot of the ${item.name} sample site's home page`}
                              unoptimized
                              loading={index === 0 ? "eager" : "lazy"}
                              fetchPriority={index === 0 ? "high" : "low"}
                              sizes="(min-width: 1024px) 58vw, 100vw"
                              className="demo-pan__img"
                            />
                          </picture>
                        </span>
                      </Link>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
