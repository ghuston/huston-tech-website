import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { HOURS_TABLE_ID } from "../shared/hours";
import { HoursToday } from "./HoursToday";
import type { bakeryHoursDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function BakeryHoursBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof bakeryHoursDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="nr-section nr-hours">
      <div className="nr-wide nr-hours-grid">
        <div className="nr-hours-main">
          <h2 id={headingId} className="nr-h2" data-arrive="rise" {...field("/heading")}>
            {content.heading}
          </h2>
          <table className="nr-week" id={HOURS_TABLE_ID} aria-labelledby={headingId}>
            <tbody>
              {content.days.map((day, index) => (
                <tr key={index} data-weekday={(index + 1) % 7}>
                  <th scope="row">
                    <span {...field(`/days/${index}/day`)}>{day.day}</span>
                    <span className="nr-today-tag">{content.todayLabel}</span>
                  </th>
                  <td {...field(`/days/${index}/hours`)}>{day.hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="nr-hours-note" {...field("/hoursNote")}>
            {content.hoursNote}
          </p>
        </div>
        <div className="nr-find" data-arrive="rise" data-arrive-step="2">
          <h3 className="nr-h3" {...field("/findHeading")}>
            {content.findHeading}
          </h3>
          <p className="nr-p" {...field("/findText")}>
            {content.findText}
          </p>
          <p className="nr-find-phone">
            <a href={content.phone.href} {...linkProps(content.phone.href)}>
              <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
            </a>
          </p>
          <p className="nr-find-mail">
            <a href={content.email.href} {...linkProps(content.email.href)}>
              <Marked mark={field("/email/label")}>{content.email.label}</Marked>
            </a>
          </p>
        </div>
      </div>
      <HoursToday />
    </section>
  );
}
