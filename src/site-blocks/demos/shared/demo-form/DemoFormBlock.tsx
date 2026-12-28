import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoForm } from "../on-demand";
import type { demoFormDefinition } from "./definition";

/** A standalone sample form section. Blocks that need a form beside other things use `DemoForm` themselves (shared/on-demand). */
export function DemoFormBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof demoFormDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="demo-formblock">
      <div className="demo-formblock-inner">
        <h2 id={headingId} {...field("/heading")}>
          {content.heading}
        </h2>
        {content.intro === undefined ? null : <p {...field("/intro")}>{content.intro}</p>}
        <DemoForm fields={content.fields} submitLabel={content.submitLabel} successTitle={content.successTitle} successBody={content.successBody} />
      </div>
    </section>
  );
}
