import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { workshopsHeaderDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";
import { DemoContact } from "../../shared/DemoFacts";
import { Wordmark } from "../Wordmark";

export function WorkshopsHeaderBlock({ content, anchor, business, marked }: BlockProps<ContentOf<typeof workshopsHeaderDefinition.fields>>) {
  return (
    <header id={anchor} className="op-header">
      <div className="op-wide op-header-in">
        <div className="op-brand">
          <Wordmark className="op-wordmark" business={business} marked={marked} />
          <p className="op-place" {...field("/place")}>
            {content.place}
          </p>
        </div>
        <nav className="op-nav" aria-label="Studio">
          {content.gift && (
            <a className="op-nav-link" href={content.gift.href} {...linkProps(content.gift.href)}>
              <Marked mark={field("/gift/label")}>{content.gift.label}</Marked>
            </a>
          )}
          <DemoContact by="phone" className="op-phone-link" business={business} marked={marked} />
          {content.book && (
            <a className="op-button op-button-small demo-press" href={content.book.href} {...linkProps(content.book.href)}>
              <Marked mark={field("/book/label")}>{content.book.label}</Marked>
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
