import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { workshopsFooterDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function WorkshopsFooterBlock({ content }: BlockProps<ContentOf<typeof workshopsFooterDefinition.fields>>) {
  const [first = "", ...rest] = content.name.split(" ");
  return (
    <footer className="op-footer">
      <div className="op-wide op-footer-in">
        <div>
          <p className="op-wordmark op-wordmark-big" {...field("/name")}>
            <span className="op-wm-a">{first}</span>
            {rest.length > 0 ? <span className="op-wm-b"> {rest.join(" ")}</span> : null}
          </p>
          <p className="op-footer-place" {...field("/place")}>
            {content.place}
          </p>
        </div>
        <ul className="op-footer-contact">
          <li>
            <a href={content.phone.href} {...linkProps(content.phone.href)}>
              <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
            </a>
          </li>
          <li>
            <a href={content.email.href} {...linkProps(content.email.href)}>
              <Marked mark={field("/email/label")}>{content.email.label}</Marked>
            </a>
          </li>
          <li {...field("/hours")}>{content.hours}</li>
          <li>
            <a href={content.top.href} {...linkProps(content.top.href)}>
              <Marked mark={field("/top/label")}>{content.top.label}</Marked>
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
