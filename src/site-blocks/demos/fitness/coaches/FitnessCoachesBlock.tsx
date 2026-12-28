import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessCoachesDefinition } from "./definition";

export function FitnessCoachesBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof fitnessCoachesDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-section">
      <div className="lh-wide">
        <h2 id={headingId} className="lh-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <ul className="lh-coaches">
          {content.coaches.map((coach, index) => (
            <li key={index} className="demo-lift" data-arrive="rise" data-arrive-step={index + 1}>
              <div className="lh-portrait" aria-hidden="true">
                <span className="lh-initials" {...field(`/coaches/${index}/initials`)}>
                  {coach.initials}
                </span>
              </div>
              <h3 className="lh-h3" {...field(`/coaches/${index}/name`)}>
                {coach.name}
              </h3>
              <p {...field(`/coaches/${index}/line`)}>{coach.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
