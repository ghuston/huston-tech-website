import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeServicesWarrantyDefinition } from "./definition";

export function HomeServicesWarrantyBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof homeServicesWarrantyDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="hs-section hs-warranty">
      <div className="hs-wide hs-warranty-grid">
        <div>
          <p className="hs-eyebrow" {...field("/eyebrow")}>
            {content.eyebrow}
          </p>
          <h2 id={headingId} className="hs-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          {content.paragraphs.map((paragraph, index) => (
            <p className="hs-p" key={index} {...field(`/paragraphs/${index}/text`)}>
              {paragraph.text}
            </p>
          ))}
        </div>
        <ul className="hs-facts">
          {content.facts.map((fact, index) => (
            <li key={index}>
              <p className="hs-fact-figure" {...field(`/facts/${index}/figure`)}>
                {fact.figure}
              </p>
              <p className="hs-fact-label" {...field(`/facts/${index}/label`)}>
                {fact.label}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
