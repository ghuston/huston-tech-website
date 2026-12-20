import { Container } from "@/components/hl/Container";
import { Photo } from "@/components/hl/Photo";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { aboutIntroDefinition } from "./definition";

export function AboutIntroBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof aboutIntroDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId}>
      <Container className="grid items-center gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16">
        <Photo
          image={content.photo}
          shape="3:2"
          sizes="(min-width: 1320px) 720px, (min-width: 768px) 55vw, 92vw"
          className="shadow-card"
          mark={field("/photo")}
        />
        <div>
          <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
            {content.heading}
          </h2>
          <p className="mt-5 max-w-intro text-lede" {...field("/body")}>{content.body}</p>
        </div>
      </Container>
    </section>
  );
}
