import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { Tab } from "../Tab";
import { SurveyStakes } from "../art/Art";
import type { engineeringProcessDefinition } from "./definition";

export function EngineeringProcessBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof engineeringProcessDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <Tab sheet={content.sheet} />
        <div className="fc-section-body">
          <h2 id={headingId} className="fc-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="fc-lede" {...field("/intro")}>
            {content.intro}
          </p>
          <ol className="fc-sheets">
            {content.steps.map((step, index) => (
              <li key={index} className="fc-sheetcard">
                <p className="fc-sheetcard-code fc-mono" {...field(`/steps/${index}/code`)}>
                  {step.code}
                </p>
                <h3 className="fc-h3" {...field(`/steps/${index}/title`)}>
                  {step.title}
                </h3>
                <p {...field(`/steps/${index}/text`)}>{step.text}</p>
                <p className="fc-timing fc-mono" {...field(`/steps/${index}/timing`)}>
                  {step.timing}
                </p>
              </li>
            ))}
          </ol>
          <DemoPhoto slot="engineering/stakes" image={content.image} mark={field("/image")} sizes="(max-width: 960px) 100vw, 800px" className="fc-photo fc-photo-wide">
            <SurveyStakes />
          </DemoPhoto>
        </div>
      </div>
    </section>
  );
}
