import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { workshopsHeaderDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function WorkshopsHeaderBlock({ content, anchor }: BlockProps<ContentOf<typeof workshopsHeaderDefinition.fields>>) {
  const [first = "", ...rest] = content.name.split(" ");
  return (
    <header id={anchor} className="op-header">
      <div className="op-wide op-header-in">
        <div className="op-brand">
          <p className="op-wordmark" {...field("/name")}>
            <span className="op-wm-a">{first}</span>
            {rest.length > 0 ? <span className="op-wm-b"> {rest.join(" ")}</span> : null}
          </p>
          <p className="op-place" {...field("/place")}>
            {content.place}
          </p>
        </div>
        <nav className="op-nav" aria-label="Studio">
          <a className="op-nav-link" href={content.gift.href} {...linkProps(content.gift.href)}>
            <Marked mark={field("/gift/label")}>{content.gift.label}</Marked>
          </a>
          <a className="op-phone-link" href={content.phone.href} {...linkProps(content.phone.href)}>
            <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
          </a>
          <a className="op-button op-button-small demo-press" href={content.book.href} {...linkProps(content.book.href)}>
            <Marked mark={field("/book/label")}>{content.book.label}</Marked>
          </a>
        </nav>
      </div>
    </header>
  );
}
