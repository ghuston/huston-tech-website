import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { therapyLetterDefinition } from "./definition";

export function TherapyLetterBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof therapyLetterDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="ss-section ss-band">
      <div className="ss-col">
        <h2 id={headingId} className="ss-h2" {...field("/heading")}>
          {content.heading}
        </h2>
        {content.paragraphs.map((text, index) => (
          <p key={index} className="ss-p" {...field(`/paragraphs/${index}`)}>
            {text}
          </p>
        ))}
      </div>
    </section>
  );
}
