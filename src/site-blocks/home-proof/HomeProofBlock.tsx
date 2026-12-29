import { CaseStudyTeaser } from "@/components/hl/CaseStudyTeaser";
import { Container } from "@/components/hl/Container";
import { ProofChips } from "@/components/hl/ProofChips";
import { Tag } from "@/components/hl/Tag";
import { TestimonialRow } from "@/components/hl/TestimonialRow";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import { getTestimonials } from "@/site-blocks/testimonials";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeProofDefinition } from "./definition";

/** The quotes come from the testimonials collection (placement "home"); everything else is this block's content. */
export function HomeProofBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof homeProofDefinition.fields>>) {
  const testimonials = getTestimonials("home");
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-8 md:scroll-mt-0">
      <Container>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3.5">
          <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
            {content.heading}
          </h2>
          <Tag>
            <Marked mark={field("/tag")}>{content.tag}</Marked>
          </Tag>
        </div>
        <div className="mt-6 md:mt-10">
          <TestimonialRow testimonials={testimonials} swipe={content.quotesLabel} />
        </div>
        <div className="mt-7 md:mt-10">
          <ProofChips content={{ stats: content.stats, footnote: content.footnote }} pointer="" />
        </div>
        <div className="hl-pairs hl-teasers mt-7 grid gap-6 md:mt-12 md:grid-cols-2 md:gap-7">
          {content.teasers.map((teaser, index) => (
            <CaseStudyTeaser
              key={index}
              name={teaser.name}
              body={teaser.body}
              href={teaser.link.href}
              linkLabel={teaser.link.label}
              image={teaser.image}
              marks={{ name: field(`/teasers/${index}/name`), body: field(`/teasers/${index}/body`), link: field(`/teasers/${index}/link/label`), image: field(`/teasers/${index}/image`) }}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
