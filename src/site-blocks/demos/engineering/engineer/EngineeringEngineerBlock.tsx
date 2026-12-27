import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Tab } from "../Tab";
import type { engineeringEngineerDefinition } from "./definition";

export function EngineeringEngineerBlock({
  content,
  anchor,
  headingId,
  labelId,
}: BlockProps<ContentOf<typeof engineeringEngineerDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <div className="fc-ruler" data-arrive="ruler" aria-hidden="true" />
        <Tab sheet={content.sheet} />
        <div className="fc-section-body fc-engineer" data-arrive="slide">
          <figure className="fc-initials-card">
            <div className="fc-initials">
              <p className="fc-seal" {...field("/initials")}>
                {content.initials}
              </p>
            </div>
            <figcaption>
              <span className="fc-engineer-name" {...field("/name")}>
                {content.name}
              </span>
              <span className="fc-mono" {...field("/license")}>
                {content.license}
              </span>
            </figcaption>
          </figure>
          <div>
            <h2 id={headingId} className="fc-h2" {...field("/heading")}>
              {content.heading}
            </h2>
            {content.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="fc-p"
                {...field(`/paragraphs/${index}/text`)}
              >
                {paragraph.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
