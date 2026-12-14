import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { engineeringFooterDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function EngineeringFooterBlock({
  content,
}: BlockProps<ContentOf<typeof engineeringFooterDefinition.fields>>) {
  return (
    <footer className="fc-footer">
      <div className="fc-wrap fc-footer-grid">
        <div>
          <p className="fc-name" {...field("/name")}>
            {content.name}
          </p>
          <p className="fc-mono fc-footer-license" {...field("/license")}>
            {content.license}
          </p>
        </div>
        <p className="fc-footer-contact fc-mono">
          <span {...field("/place")}>{content.place}</span>
          <a href={content.phone.href} {...linkProps(content.phone.href)}>
            <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
          </a>
          <a href={content.email.href} {...linkProps(content.email.href)}>
            <Marked mark={field("/email/label")}>{content.email.label}</Marked>
          </a>
        </p>
        <p className="fc-footer-note" {...field("/note")}>
          {content.note}
        </p>
      </div>
    </footer>
  );
}
