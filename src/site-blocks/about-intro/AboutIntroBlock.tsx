import { RichText } from "@/components/ui/RichText";
import { buttonsUnder } from "@/components/hl/ButtonRow";
import { RingHeadshot } from "@/components/hl/AboutTeaser";
import { Container } from "@/components/hl/Container";
import { Photo } from "@/components/hl/Photo";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { aboutIntroDefinition } from "./definition";

/** A photo beside a heading and a paragraph: a wide photo card (About, the two owners), or one person's round photo in the logo's ring (`ring`). */
export function AboutIntroBlock({ content, variant, anchor, headingId, labelId }: BlockProps<ContentOf<typeof aboutIntroDefinition.fields>>) {
  const ring = variant === "ring";
  return (
    <section id={anchor} aria-labelledby={labelId}>
      <Container className={ring ? "grid items-center gap-10 md:grid-cols-[320px_1fr] md:gap-16" : "grid items-center gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16"}>
        {ring ? (
          <RingHeadshot className="max-w-photo md:max-w-none" image={content.photo} mark={field("/photo")} />
        ) : (
          <Photo image={content.photo} shape="3:2" sizes="(min-width: 1320px) 720px, (min-width: 768px) 55vw, 92vw" className="shadow-card" mark={field("/photo")} />
        )}
        <div>
          <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
            {content.heading}
          </h2>
          {buttonsUnder(
            <RichText as="p" className={`mt-5 max-w-intro ${ring ? "text-body" : "text-lede"}`} mark={field("/body")}>{content.body}</RichText>,
            content.buttons,
          )}
        </div>
      </Container>
    </section>
  );
}
