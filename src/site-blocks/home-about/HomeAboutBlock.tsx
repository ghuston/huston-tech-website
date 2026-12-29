import { Container } from "@/components/hl/Container";
import { Photo } from "@/components/hl/Photo";
import { TextLink } from "@/components/hl/TextLink";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeAboutDefinition } from "./definition";

/**
 * The two of us: portraits side by side (every second one a little lower), then the heading, one paragraph and the link.
 * Design "default" holds one or two; "three-or-four" holds more, with the words beside them from a wide screen up. With the anchor "about-teaser" the heading id is `about-teaser-title`.
 */
export function HomeAboutBlock({ content, variant, headingId, labelId }: BlockProps<ContentOf<typeof homeAboutDefinition.fields>>) {
  const more = variant === "three-or-four";
  return (
    <section aria-labelledby={labelId}>
      <Container className={`grid items-center gap-8 md:gap-16 ${more ? "hl-about-more lg:grid-cols-2" : "md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"}`}>
        <ul className={`hl-portraits grid max-w-md grid-cols-2 gap-3.5 md:max-w-none md:gap-5 ${more ? "hl-portraits-more md:grid-cols-4 lg:grid-cols-2" : ""}`}>
          {content.portraits.map((portrait, index) => (
            <li key={index} className={index % 2 === 1 ? "mt-6 md:mt-10" : undefined}>
              <Photo image={portrait.image} shape="4:5" sizes="(min-width: 1100px) 260px, (min-width: 768px) 22vw, 42vw" mark={field(`/portraits/${index}/image`)} />
            </li>
          ))}
        </ul>
        <div className="max-w-about">
          <h2 id={headingId} className="font-ui text-h2 font-bold" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="mt-4 text-body md:mt-4.5" {...field("/body")}>
            {content.body}
          </p>
          <div className="mt-1 md:mt-2">
            <TextLink href={content.link.href} mark={field("/link/label")}>{content.link.label}</TextLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
