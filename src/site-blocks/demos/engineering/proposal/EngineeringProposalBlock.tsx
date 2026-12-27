import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import { DemoContact, DemoHours } from "../../shared/DemoFacts";
import type { ContentOf } from "@/blocks/schema";
import { DemoForm } from "../../shared/on-demand";
import { Tab } from "../Tab";
import type { engineeringProposalDefinition } from "./definition";

export function EngineeringProposalBlock({
  content,
  anchor,
  headingId,
  labelId,
  business,
  marked,
}: BlockProps<ContentOf<typeof engineeringProposalDefinition.fields>>) {
  return (
    <section
      id={anchor}
      aria-labelledby={labelId}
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
              <DemoContact by="phone" business={business} marked={marked} />
            </p>
            <div className="fc-office">
              <h3 className="fc-office-title fc-mono" {...field("/hoursHeading")}>
                {content.hoursHeading}
              </h3>
              <DemoHours business={business} marked={marked} className="fc-office-hours" />
            </div>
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
