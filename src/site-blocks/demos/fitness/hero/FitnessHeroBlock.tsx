import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessHeroDefinition } from "./definition";

export function FitnessHeroBlock({ content, anchor, headingId, primary }: BlockProps<ContentOf<typeof fitnessHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  const tableId = `${headingId}-schedule`;
  return (
    <section id={anchor} aria-labelledby={headingId} className="lh-hero">
      <div className="lh-wide lh-hero-top">
        <div className="lh-hero-copy">
          <Heading id={headingId} className="lh-h1" {...field("/title")}>
            {content.title}
          </Heading>
          <p className="lh-lede" {...field("/intro")}>
            {content.intro}
          </p>
          <p className="lh-action-row">
            <a className="lh-button" href={content.action.href}>
              <Marked mark={field("/action/label")}>{content.action.label}</Marked>
            </a>
          </p>
          <p className="lh-note" {...field("/note")}>
            {content.note}
          </p>
        </div>
        <ul className="lh-facts">
          {content.facts.map((fact, index) => (
            <li key={index}>
              <span className="lh-fact-num" {...field(`/facts/${index}/number`)}>
                {fact.number}
              </span>
              <span className="lh-fact-label" {...field(`/facts/${index}/label`)}>
                {fact.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="lh-wide lh-schedule">
        <h2 id={tableId} className="lh-h2 lh-schedule-h" {...field("/scheduleHeading")}>
          {content.scheduleHeading}
        </h2>
        <p className="lh-hint" {...field("/hint")}>
          {content.hint}
        </p>
        <div className="lh-scroll" role="region" aria-labelledby={tableId} tabIndex={0}>
          <table className="lh-table">
            <caption {...field("/caption")}>{content.caption}</caption>
            <thead>
              <tr>
                <th scope="col" {...field("/timeHeader")}>
                  {content.timeHeader}
                </th>
                {content.days.map((day, index) => (
                  <th key={index} scope="col" {...field(`/days/${index}/text`)}>
                    {day.text}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <th scope="row" {...field(`/rows/${rowIndex}/time`)}>
                    {row.time}
                  </th>
                  {row.cells.map((cell, cellIndex) => (
                    <td key={cellIndex} {...field(`/rows/${rowIndex}/cells/${cellIndex}/text`)}>
                      {cell.text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="lh-table-note" {...field("/scheduleNote")}>
          {content.scheduleNote}
        </p>
      </div>
    </section>
  );
}
