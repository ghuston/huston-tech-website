import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeServicesHeaderDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function HomeServicesHeaderBlock({ content }: BlockProps<ContentOf<typeof homeServicesHeaderDefinition.fields>>) {
  return (
    <header className="hs-header">
      <div className="hs-header-in">
        <div className="hs-brand">
          <svg className="hs-badge" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
            <circle cx="24" cy="24" r="24" className="hs-f-oak-deep" />
            <path d="M8 31 L24 13 L40 31" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="hs-s-cream" />
            <path d="M14 36 h20" strokeWidth="4" strokeLinecap="round" className="hs-s-cream" />
          </svg>
          <div>
            <p className="hs-name" {...field("/name")}>
              {content.name}
            </p>
            <p className="hs-place" {...field("/place")}>
              {content.place}
            </p>
          </div>
        </div>
        <div className="hs-header-right">
          <a className="hs-phone" href={content.phone.href} {...linkProps(content.phone.href)}>
            <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
          </a>
          <a className="hs-button hs-button-small" href={content.action.href} {...linkProps(content.action.href)}>
            <Marked mark={field("/action/label")}>{content.action.label}</Marked>
          </a>
        </div>
      </div>
    </header>
  );
}
