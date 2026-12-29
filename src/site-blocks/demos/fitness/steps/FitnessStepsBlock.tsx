import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessStepsDefinition } from "./definition";

export function FitnessStepsBlock({ content, anchor, headingId, labelId, primary }: BlockProps<ContentOf<typeof fitnessStepsDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-section lh-dark lh-steps">
      <div className="lh-wide">
        <Heading id={headingId} className="lh-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </Heading>
        <p className="lh-p lh-steps-intro" {...field("/intro")}>
          {content.intro}
        </p>
        <ol className="lh-step-list hl-pairs">
          {content.steps.map((step, index) => (
            <li key={index} data-arrive="rise" data-arrive-step={index + 1}>
              <span className="lh-plate" aria-hidden="true">
                <span className="lh-plate-num">{index + 1}</span>
              </span>
              <div>
                <h3 className="lh-h3" {...field(`/steps/${index}/title`)}>
                  {step.title}
                </h3>
                <p {...field(`/steps/${index}/body`)}>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
