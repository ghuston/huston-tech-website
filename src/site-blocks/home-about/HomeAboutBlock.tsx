import { Container } from "@/components/hl/Container";
import { Photo } from "@/components/hl/Photo";
import { TextLink } from "@/components/hl/TextLink";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeAboutDefinition } from "./definition";

/** The two of us: two portraits side by side (the second a little lower), then the heading, one paragraph and the link. The heading id is `about-teaser-title` (anchor "about-teaser"). */
export function HomeAboutBlock({ content, labelId }: BlockProps<ContentOf<typeof homeAboutDefinition.fields>>) {
  return (
    <section aria-labelledby={labelId === undefined ? undefined : "about-teaser-title"}>
      <Container className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-16">
        <ul className="grid max-w-md grid-cols-2 gap-3.5 md:max-w-none md:gap-5">
          {content.portraits.map((portrait, index) => (
            <li key={index} className={index % 2 === 1 ? "mt-6 md:mt-10" : undefined}>
              <Photo image={portrait.image} shape="4:5" sizes="(min-width: 1100px) 260px, (min-width: 768px) 22vw, 42vw" mark={field(`/portraits/${index}/image`)} />
            </li>
          ))}
        </ul>
        <div className="max-w-about">
          <h2 id="about-teaser-title" className="font-ui text-h2 font-bold" {...field("/heading")}>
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
