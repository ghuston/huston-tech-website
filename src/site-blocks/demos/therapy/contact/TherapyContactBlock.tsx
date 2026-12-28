import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { DemoForm } from "../../shared/on-demand";
import { QuietPathArt } from "../art/Art";
import { MarkedHeading } from "../mark/SameSideMark";
import type { therapyContactDefinition } from "./definition";
import { DemoContact, DemoHours } from "../../shared/DemoFacts";

export function TherapyContactBlock({ content, anchor, headingId, labelId, business, marked }: BlockProps<ContentOf<typeof therapyContactDefinition.fields>>) {
  return (
    <>
      <div className="ss-break ss-break-before" data-arrive="fade">
        <DemoPhoto slot="therapy/quiet-path" slotId="therapy/quiet-path" image={content.image} mark={field("/image")} sizes="(max-width: 1200px) 100vw, 1200px" className="ss-photo ss-photo-path">
          <QuietPathArt />
        </DemoPhoto>
      </div>
      <section id={anchor} aria-labelledby={labelId} className="ss-section ss-band ss-contact">
        <div className="ss-wide ss-contact-grid" data-arrive="fade">
          <div>
            <MarkedHeading mark>
              <h2 id={headingId} className="ss-h2" {...field("/heading")}>
                {content.heading}
              </h2>
            </MarkedHeading>
            <p className="ss-p" {...field("/intro")}>
              {content.intro}
            </p>
            <p className="ss-phone">
              <DemoContact by="phone" business={business} marked={marked} />
            </p>
            <div className="ss-hours">
              <h3 className="ss-hours-head" {...field("/hoursHeading")}>
                {content.hoursHeading}
              </h3>
              <DemoHours business={business} marked={marked} />
            </div>
            <h3 className="ss-h3 ss-form-heading" {...field("/formHeading")}>
              {content.formHeading}
            </h3>
            <DemoForm fields={content.fields} submitLabel={content.submitLabel} successTitle={content.successTitle} successBody={content.successBody} />
          </div>
          <div className="ss-next">
            <h3 className="ss-h3" {...field("/nextHeading")}>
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
      </section>
    </>
  );
}
