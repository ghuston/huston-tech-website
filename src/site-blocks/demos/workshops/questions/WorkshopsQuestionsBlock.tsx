import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { workshopsQuestionsDefinition } from "./definition";

export function WorkshopsQuestionsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof workshopsQuestionsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="op-section op-questions">
      <div className="op-wide op-faq-grid">
        <h2 id={headingId} className="op-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <div className="op-faq">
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
