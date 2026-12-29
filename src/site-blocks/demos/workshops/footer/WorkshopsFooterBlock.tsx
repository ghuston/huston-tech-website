import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { workshopsFooterDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";
import { DemoContact, DemoFact, DemoHours } from "../../shared/DemoFacts";
import { Wordmark } from "../Wordmark";

export function WorkshopsFooterBlock({ content, business, marked }: BlockProps<ContentOf<typeof workshopsFooterDefinition.fields>>) {
  return (
    <footer className="op-footer">
      <div className="op-wide op-footer-in">
        <div>
          <Wordmark className="op-wordmark op-wordmark-big" business={business} marked={marked} />
          <p className="op-footer-place">
            <DemoFact fact="address" business={business} marked={marked} />
          </p>
        </div>
        <ul className="op-footer-contact">
          <li>
            <DemoContact by="phone" business={business} marked={marked} />
          </li>
          <li>
            <DemoContact by="email" business={business} marked={marked} />
          </li>
          <li>
            <DemoHours className="op-footer-hours" business={business} marked={marked} />
          </li>
          {content.top && (
            <li>
              <a href={content.top.href} {...linkProps(content.top.href)}>
                <Marked mark={field("/top/label")}>{content.top.label}</Marked>
              </a>
            </li>
          )}
        </ul>
      </div>
    </footer>
  );
}
