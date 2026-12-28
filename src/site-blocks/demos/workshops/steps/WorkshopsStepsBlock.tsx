import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { workshopsStepsDefinition } from "./definition";

export function WorkshopsStepsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof workshopsStepsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="op-section op-steps">
      <div className="op-wide">
        <div className="op-head" data-arrive="rise">
          <h2 id={headingId} className="op-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="op-p" {...field("/intro")}>
            {content.intro}
          </p>
        </div>
        <ol className="op-step-list">
          {content.steps.map((step, index) => (
            <li key={index} data-arrive="rise" data-arrive-step={index + 1}>
              <span className="op-step-num" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="op-h3" {...field(`/steps/${index}/title`)}>
                {step.title}
              </h3>
              <p {...field(`/steps/${index}/body`)}>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
