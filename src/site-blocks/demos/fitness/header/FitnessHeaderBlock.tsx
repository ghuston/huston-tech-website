import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessHeaderDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";
import { DemoFact } from "../../shared/DemoFacts";

export function FitnessHeaderBlock({ content, business, marked }: BlockProps<ContentOf<typeof fitnessHeaderDefinition.fields>>) {
  return (
    <header className="lh-header">
      <div className="lh-header-in">
        <div>
          <p className="lh-name">
            <DemoFact fact="name" business={business} marked={marked} />
          </p>
          <p className="lh-place" {...field("/place")}>
            {content.place}
          </p>
        </div>
        {content.action && (
          <a className="lh-header-link" href={content.action.href} {...linkProps(content.action.href)}>
            <Marked mark={field("/action/label")}>{content.action.label}</Marked>
          </a>
        )}
      </div>
    </header>
  );
}
