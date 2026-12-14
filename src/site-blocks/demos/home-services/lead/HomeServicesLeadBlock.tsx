import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeServicesLeadDefinition } from "./definition";

export function HomeServicesLeadBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof homeServicesLeadDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="hs-section hs-lead">
      <div className="hs-wide">
        <p className="hs-eyebrow" {...field("/eyebrow")}>
          {content.eyebrow}
        </p>
        <h2 id={headingId} className="hs-h2" {...field("/heading")}>
          {content.heading}
        </h2>
        <p className="hs-p hs-measure" {...field("/text")}>
          {content.text}
        </p>
      </div>
    </section>
  );
}
