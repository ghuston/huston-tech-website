import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoForm } from "../../shared/on-demand";
import type { fitnessBookDefinition } from "./definition";
import { DemoContact } from "../../shared/DemoFacts";

export function FitnessBookBlock({ content, anchor, headingId, labelId, business, marked }: BlockProps<ContentOf<typeof fitnessBookDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-section lh-dark lh-book">
      <div className="lh-wide lh-book-grid">
        <div className="lh-book-side">
          <h2 id={headingId} className="lh-h2" data-arrive="rise" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="lh-p" {...field("/intro")}>
            {content.intro}
          </p>
          <p className="lh-phone" data-arrive="rise" data-arrive-step="1">
            <DemoContact by="phone" business={business} marked={marked} />
          </p>
          <p>
            <DemoContact by="email" business={business} marked={marked} className="lh-mail" />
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
