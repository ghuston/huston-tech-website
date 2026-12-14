import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Tab } from "../Tab";
import type { engineeringServicesDefinition } from "./definition";

export function EngineeringServicesBlock({ content, anchor, headingId, primary }: BlockProps<ContentOf<typeof engineeringServicesDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={headingId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <Tab sheet={content.sheet} />
        <div className="fc-section-body">
          <Heading id={headingId} className="fc-h2" {...field("/heading")}>
            {content.heading}
          </Heading>
          <table className="fc-table">
            <caption className="fc-caption" {...field("/caption")}>
              {content.caption}
            </caption>
            <thead>
              <tr>
                <th scope="col" className="fc-mono" {...field("/deliverableHead")}>
                  {content.deliverableHead}
                </th>
                <th scope="col" className="fc-mono" {...field("/coversHead")}>
                  {content.coversHead}
                </th>
                <th scope="col" className="fc-mono" {...field("/timelineHead")}>
                  {content.timelineHead}
                </th>
              </tr>
            </thead>
            <tbody>
              {content.rows.map((row, index) => (
                <tr key={index}>
                  <th scope="row">
                    <span className="fc-code fc-mono" {...field(`/rows/${index}/code`)}>
                      {row.code}
                    </span>
                    <span className="fc-rowname" {...field(`/rows/${index}/name`)}>
                      {row.name}
                    </span>
                  </th>
                  <td {...field(`/rows/${index}/covers`)}>{row.covers}</td>
                  <td className="fc-mono fc-timeline" {...field(`/rows/${index}/timeline`)}>
                    {row.timeline}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
