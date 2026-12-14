import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Tab } from "../Tab";
import type { engineeringEngineerDefinition } from "./definition";

export function EngineeringEngineerBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof engineeringEngineerDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <Tab sheet={content.sheet} />
        <div className="fc-section-body fc-engineer">
          <figure className="fc-initials-card">
            <p className="fc-initials" {...field("/initials")}>
              {content.initials}
            </p>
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
              <p key={index} className="fc-p" {...field(`/paragraphs/${index}/text`)}>
                {paragraph.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
