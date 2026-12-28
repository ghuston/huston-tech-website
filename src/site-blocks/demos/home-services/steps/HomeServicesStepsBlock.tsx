import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeServicesStepsDefinition } from "./definition";

export function HomeServicesStepsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof homeServicesStepsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="hs-section hs-steps-section">
      <div className="hs-wide">
        <p className="hs-eyebrow" data-arrive="rise" {...field("/eyebrow")}>
          {content.eyebrow}
        </p>
        <h2 id={headingId} className="hs-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <ol className="hs-steps">
          {content.steps.map((step, index) => (
            <li key={index} data-arrive="rise" data-arrive-step={String((index % 2) + 1)}>
              <div className="hs-step-card">
                <h3 className="hs-h3" {...field(`/steps/${index}/title`)}>
                  {step.title}
                </h3>
                <p className="hs-who" {...field(`/steps/${index}/who`)}>
                  {step.who}
                </p>
                <p className="hs-p" {...field(`/steps/${index}/text`)}>
                  {step.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
