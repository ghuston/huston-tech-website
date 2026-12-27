import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { TwoCupsArt } from "../art/Art";
import { MarkedHeading } from "../mark/SameSideMark";
import type { therapyStepsDefinition } from "./definition";

export function TherapyStepsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof therapyStepsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="ss-section">
      <div className="ss-wide ss-split">
        <div data-arrive="fade">
          <MarkedHeading>
            <h2 id={headingId} className="ss-h2" {...field("/heading")}>
              {content.heading}
            </h2>
          </MarkedHeading>
        </div>
      <ol className="ss-steps">
        {content.steps.map((step, index) => (
          <li key={index} data-arrive="fade" data-arrive-step={Math.min(index + 1, 3)}>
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
      </div>
      <div className="ss-break ss-break-after" data-arrive="fade">
        <DemoPhoto slot="therapy/two-cups" slotId="therapy/two-cups" image={content.image} mark={field("/image")} sizes="(max-width: 1200px) 100vw, 1200px" className="ss-photo ss-photo-short">
          <TwoCupsArt />
        </DemoPhoto>
      </div>
    </section>
  );
}
