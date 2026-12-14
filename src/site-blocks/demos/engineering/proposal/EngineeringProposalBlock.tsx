import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoForm } from "../../shared/on-demand";
import { Tab } from "../Tab";
import type { engineeringProposalDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function EngineeringProposalBlock({
  content,
  anchor,
  headingId,
}: BlockProps<ContentOf<typeof engineeringProposalDefinition.fields>>) {
  return (
    <section
      id={anchor}
      aria-labelledby={headingId}
      className="fc-section fc-proposal"
    >
      <div className="fc-wrap fc-section-grid">
        <div className="fc-ruler" data-arrive="ruler" aria-hidden="true" />
        <Tab sheet={content.sheet} />
        <div className="fc-section-body fc-proposal-grid" data-arrive="slide">
          <div className="fc-formbox">
            <h2 id={headingId} className="fc-h2" {...field("/heading")}>
              {content.heading}
            </h2>
            <p className="fc-p" {...field("/intro")}>
              {content.intro}
            </p>
            <DemoForm
              fields={content.fields}
              submitLabel={content.submitLabel}
              successTitle={content.successTitle}
              successBody={content.successBody}
            />
          </div>
          <div className="fc-next">
            <p className="fc-phone">
              <a href={content.phone.href} {...linkProps(content.phone.href)}>
                <Marked mark={field("/phone/label")}>
                  {content.phone.label}
                </Marked>
              </a>
            </p>
            <h3 className="fc-h3" {...field("/nextHeading")}>
              {content.nextHeading}
            </h3>
            <ol>
              {content.next.map((step, index) => (
                <li key={index} {...field(`/next/${index}/text`)}>
                  {step.text}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
