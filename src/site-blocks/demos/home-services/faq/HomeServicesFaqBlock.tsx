import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeServicesFaqDefinition } from "./definition";

export function HomeServicesFaqBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof homeServicesFaqDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="hs-section hs-faq-section">
      <div className="hs-wide hs-faq-grid">
        <h2 id={headingId} className="hs-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <div className="hs-faq" data-arrive="rise" data-arrive-step="2">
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
