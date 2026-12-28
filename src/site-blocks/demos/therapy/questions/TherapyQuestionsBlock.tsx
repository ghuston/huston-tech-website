import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { MarkedHeading } from "../mark/SameSideMark";
import type { therapyQuestionsDefinition } from "./definition";

export function TherapyQuestionsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof therapyQuestionsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="ss-section">
      <div className="ss-wide ss-split" data-arrive="fade">
        <MarkedHeading>
          <h2 id={headingId} className="ss-h2" {...field("/heading")}>
            {content.heading}
          </h2>
        </MarkedHeading>
        <div className="ss-faq">
          {content.items.map((item, index) => (
            <details key={index}>
              <summary>
                <span {...field(`/items/${index}/question`)}>{item.question}</span>
              </summary>
              <p {...field(`/items/${index}/answer`)}>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
