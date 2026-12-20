import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { bakeryFooterDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function BakeryFooterBlock({ content }: BlockProps<ContentOf<typeof bakeryFooterDefinition.fields>>) {
  return (
    <footer className="nr-footer">
      <div className="nr-wide nr-footer-in">
        <div>
          <p className="nr-name" {...field("/name")}>
            {content.name}
          </p>
          <p className="nr-footer-place" {...field("/place")}>
            {content.place}
          </p>
        </div>
        <p className="nr-footer-contact">
          <a href={content.phone.href} {...linkProps(content.phone.href)}>
            <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
          </a>
          <a href={content.email.href} {...linkProps(content.email.href)}>
            <Marked mark={field("/email/label")}>{content.email.label}</Marked>
          </a>
        </p>
        <p className="nr-footer-hours" {...field("/hours")}>
          {content.hours}
        </p>
      </div>
      <p className="nr-wide nr-allergy" {...field("/allergy")}>
        {content.allergy}
      </p>
    </footer>
  );
}
