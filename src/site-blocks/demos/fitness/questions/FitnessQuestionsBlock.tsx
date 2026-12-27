import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessQuestionsDefinition } from "./definition";

export function FitnessQuestionsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof fitnessQuestionsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-section lh-tint">
      <div className="lh-wide lh-faqgrid">
        <h2 id={headingId} className="lh-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <div className="lh-faq">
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
