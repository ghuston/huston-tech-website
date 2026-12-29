import { ActionLink } from "@/components/hl/ActionLink";
import { CaseStudyTeaser } from "@/components/hl/CaseStudyTeaser";
import { Container } from "@/components/hl/Container";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { pastWorkCardsDefinition } from "./definition";

export function PastWorkCardsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof pastWorkCardsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-12 md:scroll-mt-16">
      <Container>
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <p className="mt-5 max-w-intro text-body" {...field("/intro")}>
          {content.intro}
        </p>
        <div className="hl-pairs hl-teasers mt-8 grid gap-6 md:mt-10 md:grid-cols-2 md:gap-7">
          {content.cards.map((card, index) => (
            <CaseStudyTeaser
              key={index}
              name={card.name}
              body={card.body}
              href={card.link.href}
              linkLabel={card.link.label}
              image={card.image}
              marks={{ name: field(`/cards/${index}/name`), body: field(`/cards/${index}/body`), link: field(`/cards/${index}/link/label`), image: field(`/cards/${index}/image`) }}
            />
          ))}
        </div>
        {content.more && (
          <div className="mt-6">
            <ActionLink action={content.more} fallback="link" mark={field("/more/label")} />
          </div>
        )}
      </Container>
    </section>
  );
}
