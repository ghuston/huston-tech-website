import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoForm } from "../../shared/on-demand";
import type { fitnessBookDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function FitnessBookBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof fitnessBookDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="lh-section lh-dark lh-book">
      <div className="lh-wide lh-book-grid">
        <div className="lh-book-side">
          <h2 id={headingId} className="lh-h2" data-arrive="rise" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="lh-p" {...field("/intro")}>
            {content.intro}
          </p>
          <p className="lh-phone" data-arrive="rise" data-arrive-step="1">
            <a href={content.phone.href} {...linkProps(content.phone.href)}>
              <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
            </a>
          </p>
          <p>
            <a className="lh-mail" href={content.email.href} {...linkProps(content.email.href)}>
              <Marked mark={field("/email/label")}>{content.email.label}</Marked>
            </a>
          </p>
          <div className="lh-stripe" aria-hidden="true" />
        </div>
        <div className="lh-card" data-arrive="rise" data-arrive-step="2">
          <h3 className="lh-h3" {...field("/formHeading")}>
            {content.formHeading}
          </h3>
          <DemoForm fields={content.fields} submitLabel={content.submitLabel} successTitle={content.successTitle} successBody={content.successBody} />
        </div>
      </div>
    </section>
  );
}
