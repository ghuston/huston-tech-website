import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessVisitDefinition } from "./definition";
import { DemoHours } from "../../shared/DemoFacts";

export function FitnessVisitBlock({ content, anchor, headingId, labelId, business, marked }: BlockProps<ContentOf<typeof fitnessVisitDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-section">
      <div className="lh-wide lh-visit">
        <div data-arrive="rise">
          <h2 id={headingId} className="lh-h2" {...field("/bringHeading")}>
            {content.bringHeading}
          </h2>
          <ul className="lh-checks">
            {content.bring.map((item, index) => (
              <li key={index} {...field(`/bring/${index}/text`)}>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
        <div data-arrive="rise" data-arrive-step="2">
          <h2 className="lh-h2" {...field("/parkHeading")}>
            {content.parkHeading}
          </h2>
          {content.parking.map((line, index) => (
            <p key={index} className="lh-p" {...field(`/parking/${index}/text`)}>
              {line.text}
            </p>
          ))}
          <h2 className="lh-h2 lh-hours-head" {...field("/hoursHeading")}>
            {content.hoursHeading}
          </h2>
          <DemoHours business={business} marked={marked} className="lh-hours" />
        </div>
      </div>
    </section>
  );
}
