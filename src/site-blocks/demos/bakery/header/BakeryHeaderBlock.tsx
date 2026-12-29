import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { OrangeMark } from "../art/Art";
import { DemoContact, DemoFact } from "../../shared/DemoFacts";
import type { bakeryHeaderDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function BakeryHeaderBlock({ content, business, marked }: BlockProps<ContentOf<typeof bakeryHeaderDefinition.fields>>) {
  return (
    <header className="nr-header">
      <div className="nr-awning" aria-hidden="true" />
      <div className="nr-wide nr-header-in">
        <div className="nr-sign">
          <OrangeMark />
          <div>
            <p className="nr-name">
              <DemoFact fact="name" business={business} marked={marked} />
            </p>
            <p className="nr-descriptor" {...field("/descriptor")}>
              {content.descriptor}
            </p>
          </div>
        </div>
        <div className="nr-header-actions">
          <DemoContact by="phone" className="nr-phone" business={business} marked={marked} />
          {content.action && (
            <a className="nr-button nr-button-small demo-press" href={content.action.href} {...linkProps(content.action.href)}>
              <Marked mark={field("/action/label")}>{content.action.label}</Marked>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
