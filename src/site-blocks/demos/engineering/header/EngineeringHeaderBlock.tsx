import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { engineeringHeaderDefinition } from "./definition";

export function EngineeringHeaderBlock({ content }: BlockProps<ContentOf<typeof engineeringHeaderDefinition.fields>>) {
  return (
    <header className="fc-header">
      <div className="fc-wrap fc-header-grid">
        <div className="fc-header-name">
          <p className="fc-name" {...field("/name")}>
            {content.name}
          </p>
          <p className="fc-line" {...field("/line")}>
            {content.line}
          </p>
        </div>
        <p className="fc-header-sheet fc-mono" {...field("/sheet")}>
          {content.sheet}
        </p>
        <a className="fc-button fc-header-action" href={content.action.href}>
          <Marked mark={field("/action/label")}>{content.action.label}</Marked>
        </a>
      </div>
    </header>
  );
}
