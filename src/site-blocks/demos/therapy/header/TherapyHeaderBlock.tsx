import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { SameSideMark } from "../mark/SameSideMark";
import type { therapyHeaderDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function TherapyHeaderBlock({ content }: BlockProps<ContentOf<typeof therapyHeaderDefinition.fields>>) {
  return (
    <header className="ss-header">
      <div className="ss-header-in">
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
        <a className="ss-header-call" href={content.action.href} {...linkProps(content.action.href)}>
          <Marked mark={field("/action/label")}>{content.action.label}</Marked>
        </a>
      </div>
    </header>
  );
}
