import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Frame } from "../Frame";
import { Tab } from "../Tab";
import { SurveyStakes } from "../art/Art";
import type { engineeringProcessDefinition } from "./definition";

export function EngineeringProcessBlock({
  content,
  anchor,
  headingId,
  labelId,
}: BlockProps<ContentOf<typeof engineeringProcessDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <div className="fc-ruler" data-arrive="ruler" aria-hidden="true" />
        <Tab sheet={content.sheet} />
        <div className="fc-section-body" data-arrive="slide">
          <h2 id={headingId} className="fc-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="fc-lede" {...field("/intro")}>
            {content.intro}
          </p>
          <div className="fc-process-grid">
            <ol className="fc-steps">
              {content.steps.map((step, index) => (
                <li key={index} className="fc-step">
                  <p
                    className="fc-step-code fc-mono"
                    {...field(`/steps/${index}/code`)}
                  >
                    {step.code}
                  </p>
                  <div className="fc-step-body">
                    <h3 className="fc-h3" {...field(`/steps/${index}/title`)}>
                      {step.title}
                    </h3>
                    <p {...field(`/steps/${index}/text`)}>{step.text}</p>
                    <p
                      className="fc-timing fc-mono"
                      {...field(`/steps/${index}/timing`)}
                    >
                      {step.timing}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Frame
              slot="engineering/stakes"
              image={content.image}
              imagePointer="/image"
              logPointer="/photoLog"
              log={content.photoLog}
              sizes="(max-width: 960px) 100vw, 420px"
              shape="fc-shape-43"
              className="fc-process-photo"
            >
              <SurveyStakes />
            </Frame>
          </div>
        </div>
      </div>
    </section>
  );
}
