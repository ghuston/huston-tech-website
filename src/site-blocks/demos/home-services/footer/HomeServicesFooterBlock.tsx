import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeServicesFooterDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function HomeServicesFooterBlock({ content }: BlockProps<ContentOf<typeof homeServicesFooterDefinition.fields>>) {
  return (
    <footer className="hs-footer">
      <div className="hs-wide hs-footer-in">
        <div>
          <p className="hs-footer-name" {...field("/name")}>
            {content.name}
          </p>
          <p className="hs-footer-small" {...field("/license")}>
            {content.license}
          </p>
          <small className="hs-footer-small hs-footer-note" {...field("/note")}>
            {content.note}
          </small>
        </div>
        <p className="hs-footer-contact">
          <span {...field("/place")}>{content.place}</span>
          <a href={content.phone.href} {...linkProps(content.phone.href)}>
            <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
          </a>
        </p>
      </div>
    </footer>
  );
}
