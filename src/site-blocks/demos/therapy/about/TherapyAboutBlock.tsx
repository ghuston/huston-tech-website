import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { therapyAboutDefinition } from "./definition";

export function TherapyAboutBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof therapyAboutDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="ss-section">
      <div className="ss-wide ss-about">
        <div className="ss-initials" aria-hidden="true">
          <span {...field("/initials")}>{content.initials}</span>
        </div>
        <div className="ss-about-copy">
          <h2 id={headingId} className="ss-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          {content.paragraphs.map((text, index) => (
            <p key={index} className="ss-p" {...field(`/paragraphs/${index}`)}>
              {text}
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
