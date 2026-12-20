import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessFooterDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function FitnessFooterBlock({ content }: BlockProps<ContentOf<typeof fitnessFooterDefinition.fields>>) {
  return (
    <footer className="lh-footer">
      <div className="lh-wide lh-footer-in">
        <p className="lh-name" {...field("/name")}>
          {content.name}
        </p>
        <p className="lh-footer-contact">
          <span {...field("/place")}>{content.place}</span>
          <a href={content.phone.href} {...linkProps(content.phone.href)}>
            <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
          </a>
        </p>
      </div>
      <p className="lh-wide lh-health" {...field("/health")}>
        {content.health}
      </p>
    </footer>
  );
}
