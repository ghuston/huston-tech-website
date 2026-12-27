import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { bakeryQuestionsDefinition } from "./definition";

export function BakeryQuestionsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof bakeryQuestionsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="nr-section nr-questions">
      <div className="nr-wide nr-faqgrid">
        <h2 id={headingId} className="nr-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <div className="nr-faq">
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
