import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { SameSideMark } from "../mark/SameSideMark";
import type { therapyFooterDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function TherapyFooterBlock({ content }: BlockProps<ContentOf<typeof therapyFooterDefinition.fields>>) {
  return (
    <footer className="ss-footer">
      <div className="ss-wide ss-footer-in">
        <div className="ss-brand">
          <SameSideMark className="ss-mark-small" />
          <div>
          <p className="ss-name" {...field("/name")}>
            {content.name}
          </p>
          <p className="ss-license" {...field("/license")}>
            {content.license}
          </p>
          </div>
        </div>
        <p className="ss-footer-contact">
          <span {...field("/place")}>{content.place}</span>
          <a href={content.phone.href} {...linkProps(content.phone.href)}>
            <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
          </a>
        </p>
      </div>
      <p className="ss-wide ss-emergency" {...field("/emergency")}>
        {content.emergency}
      </p>
    </footer>
  );
}
