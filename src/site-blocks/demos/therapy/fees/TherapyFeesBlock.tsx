import { Text } from "@/components/ui/Text";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { MarkedHeading } from "../mark/SameSideMark";
import type { therapyFeesDefinition } from "./definition";

export function TherapyFeesBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof therapyFeesDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="ss-section ss-band">
      <div className="ss-wide ss-split" data-arrive="fade">
        <MarkedHeading>
          <h2 id={headingId} className="ss-h2" {...field("/heading")}>
            {content.heading}
          </h2>
        </MarkedHeading>
        <dl className="ss-fees">
          {content.rows.map((row, index) => (
            <div key={index}>
              <dt>
                <span {...field(`/rows/${index}/label`)}>{row.label}</span>
                <span className="ss-fee-detail" {...field(`/rows/${index}/detail`)}>
                  {row.detail}
                </span>
              </dt>
              <dd {...field(`/rows/${index}/price`)}>{row.price}</dd>
            </div>
          ))}
        </dl>
        {content.paragraphs.map((paragraph, index) => (
          <p key={index} className="ss-p" {...field(`/paragraphs/${index}/text`)}>
            <Text>{paragraph.text}</Text>
          </p>
        ))}
      </div>
    </section>
  );
}
