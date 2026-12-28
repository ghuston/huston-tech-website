import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { Bench } from "../art/Art";
import type { bakeryPeopleDefinition } from "./definition";

export function BakeryPeopleBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof bakeryPeopleDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="nr-section nr-people">
      <div className="nr-wide nr-people-grid">
        <DemoPhoto slot="bakery/bench" slotId="bakery/bench" image={content.image} mark={field("/image")} sizes="(min-width: 62rem) 640px, 100vw" className="nr-bench-photo">
          <Bench />
        </DemoPhoto>
        <div className="nr-people-copy">
          <h2 id={headingId} className="nr-h2" data-arrive="rise" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="nr-p" data-arrive="rise" data-arrive-step="1" {...field("/body")}>
            {content.body}
          </p>
          <ul className="nr-bakers" data-arrive="rise" data-arrive-step="2">
            {content.people.map((person, index) => (
              <li key={index}>
                <span className="nr-initials" {...field(`/people/${index}/initials`)}>
                  {person.initials}
                </span>
                <span className="nr-baker-role" {...field(`/people/${index}/role`)}>
                  {person.role}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
