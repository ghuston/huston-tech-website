import { Container } from "@/components/hl/Container";
import { Photo } from "@/components/hl/Photo";
import { TextLink } from "@/components/hl/TextLink";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeAboutDefinition } from "./definition";

/** The two of us: a photo of both owners beside a heading, one paragraph and a link to About. The heading id is `about-teaser-title` (anchor "about-teaser"). */
export function HomeAboutBlock({ content, anchor }: BlockProps<ContentOf<typeof homeAboutDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby="about-teaser-title">
      <Container className="relative z-1 grid items-center gap-7 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-14">
        <Photo image={content.photo} shape="3:2" sizes="(min-width: 768px) 46vw, 100vw" mark={field("/photo")} className="shadow-lift" />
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
