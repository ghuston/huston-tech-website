import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { TwoCups } from "../art/Art";
import type { therapyStepsDefinition } from "./definition";

export function TherapyStepsBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof therapyStepsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="ss-section">
      <div className="ss-col">
        <h2 id={headingId} className="ss-h2" {...field("/heading")}>
          {content.heading}
        </h2>
      </div>
      <ol className="ss-steps ss-col">
        {content.steps.map((step, index) => (
          <li key={index}>
            <p className="ss-length" {...field(`/steps/${index}/length`)}>
              {step.length}
            </p>
            <div>
              <h3 className="ss-h3" {...field(`/steps/${index}/title`)}>
                {step.title}
              </h3>
              <p {...field(`/steps/${index}/text`)}>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="ss-wide">
        <DemoPhoto slot="therapy/cups" image={content.image} mark={field("/image")} sizes="(max-width: 1000px) 100vw, 960px" className="ss-photo ss-photo-short">
          <TwoCups />
        </DemoPhoto>
      </div>
    </section>
  );
}
