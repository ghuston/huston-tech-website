import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoForm } from "../../shared/on-demand";
import type { therapyContactDefinition } from "./definition";

export function TherapyContactBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof therapyContactDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="ss-section ss-band ss-contact">
      <div className="ss-wide ss-contact-grid">
        <div>
          <h2 id={headingId} className="ss-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="ss-p" {...field("/intro")}>
            {content.intro}
          </p>
          <p className="ss-phone">
            <a href={content.phone.href}>
              <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
            </a>
          </p>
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
              <li key={index} {...field(`/next/${index}`)}>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
