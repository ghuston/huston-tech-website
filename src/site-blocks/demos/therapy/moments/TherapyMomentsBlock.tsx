import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { MarkedHeading } from "../mark/SameSideMark";
import type { therapyMomentsDefinition } from "./definition";

export function TherapyMomentsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof therapyMomentsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="ss-section">
      <div className="ss-wide ss-split" data-arrive="fade">
        <MarkedHeading>
          <h2 id={headingId} className="ss-h2" {...field("/heading")}>
            {content.heading}
          </h2>
        </MarkedHeading>
        <ul className="ss-moments">
          {content.items.map((item, index) => (
            <li key={index} {...field(`/items/${index}/text`)}>
              {item.text}
            </li>
          ))}
        </ul>
        <p className="ss-closing" {...field("/closing")}>
          {content.closing}
        </p>
      </div>
    </section>
  );
}
