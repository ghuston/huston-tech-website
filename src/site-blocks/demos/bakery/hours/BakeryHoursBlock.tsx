import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoContact, DemoHours } from "../../shared/DemoFacts";
import { HOURS_LIST_ID } from "../shared/hours";
import { HoursToday } from "./HoursToday";
import type { bakeryHoursDefinition } from "./definition";

export function BakeryHoursBlock({ content, anchor, headingId, labelId, business, marked }: BlockProps<ContentOf<typeof bakeryHoursDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="nr-section nr-hours">
      <div className="nr-wide nr-hours-grid">
        <div className="nr-hours-main">
          <h2 id={headingId} className="nr-h2" data-arrive="rise" {...field("/heading")}>
            {content.heading}
          </h2>
          <DemoHours className="nr-week" id={HOURS_LIST_ID} business={business} marked={marked} />
        </div>
        <div className="nr-find" data-arrive="rise" data-arrive-step="2">
          <h3 className="nr-h3" {...field("/findHeading")}>
            {content.findHeading}
          </h3>
          <p className="nr-p" {...field("/findText")}>
            {content.findText}
          </p>
          <p className="nr-find-phone">
            <DemoContact by="phone" business={business} marked={marked} />
          </p>
          <p className="nr-find-mail">
            <DemoContact by="email" business={business} marked={marked} />
          </p>
        </div>
      </div>
      <HoursToday label={content.todayLabel} />
    </section>
  );
}
