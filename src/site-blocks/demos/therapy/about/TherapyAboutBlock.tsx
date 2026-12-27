import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { MarkedHeading } from "../mark/SameSideMark";
import type { therapyAboutDefinition } from "./definition";

export function TherapyAboutBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof therapyAboutDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="ss-section">
      <div className="ss-wide ss-about" data-arrive="fade">
        <div className="ss-initials" aria-hidden="true">
          <span {...field("/initials")}>{content.initials}</span>
        </div>
        <div className="ss-about-copy">
          <MarkedHeading>
            <h2 id={headingId} className="ss-h2" {...field("/heading")}>
              {content.heading}
            </h2>
          </MarkedHeading>
          {content.paragraphs.map((paragraph, index) => (
            <p key={index} className="ss-p" {...field(`/paragraphs/${index}/text`)}>
              {paragraph.text}
            </p>
          ))}
          <p className="ss-credential" {...field("/credential")}>
            {content.credential}
          </p>
        </div>
      </div>
    </section>
  );
}
