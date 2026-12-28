import { RichText } from "@/components/ui/RichText";
import { buttonsUnder } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { Photo } from "@/components/hl/Photo";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { peoplePairDefinition } from "./definition";

const COLUMNS: Record<number, string> = {
  1: "md:grid-cols-1 md:max-w-story",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-2 lg:grid-cols-4",
};

export function PeoplePairBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof peoplePairDefinition.fields>>) {
  const count = content.people.length;
  return (
    <section id={anchor} aria-labelledby={labelId}>
      <Container>
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        {buttonsUnder(
          <ul className={`mt-8 grid list-none gap-12 p-0 md:mt-12 md:gap-x-10 lg:gap-x-12 ${COLUMNS[count] ?? COLUMNS[2]}`}>
            {content.people.map((person, index) => (
              <li key={index} className={`grid content-start gap-5 ${count <= 2 ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-8" : ""}`}>
                <Photo
                  image={person.photo}
                  shape="4:5"
                  sizes="(min-width: 1320px) 330px, (min-width: 1024px) 24vw, (min-width: 768px) 46vw, 92vw"
                  className="shadow-card"
                  mark={field(`/people/${index}/photo`)}
                />
                <div>
                  <h3 className="font-ui text-subhead font-bold md:text-card-title" {...field(`/people/${index}/name`)}>
                    {person.name}
                  </h3>
                  <p className="mt-2 max-w-narrow font-ui text-blurb font-medium text-green" {...field(`/people/${index}/title`)}>
                    {person.title}
                  </p>
                  <RichText as="p" className="mt-4 max-w-narrow text-body" mark={field(`/people/${index}/body`)}>
                    {person.body}
                  </RichText>
                </div>
              </li>
            ))}
          </ul>,
          content.buttons,
        )}
      </Container>
    </section>
  );
}
