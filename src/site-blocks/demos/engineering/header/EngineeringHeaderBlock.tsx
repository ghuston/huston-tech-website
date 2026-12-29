import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import { DemoFact } from "../../shared/DemoFacts";
import type { ContentOf } from "@/blocks/schema";
import type { engineeringHeaderDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function EngineeringHeaderBlock({
  content,
  business,
  marked,
}: BlockProps<ContentOf<typeof engineeringHeaderDefinition.fields>>) {
  return (
    <header className="fc-header">
      <div className="fc-wrap fc-header-grid">
        <div className="fc-header-name">
          <svg
            viewBox="0 0 32 32"
            className="fc-mark"
            aria-hidden="true"
            focusable="false"
          >
            <rect
              x="2"
              y="2"
              width="28"
              height="28"
              fill="none"
              strokeWidth="2"
              className="fc-s-ink"
            />
            <path d="M16 2V30M2 16H30" strokeWidth="1.5" className="fc-s-ink" />
            <circle
              cx="16"
              cy="16"
              r="5"
              className="fc-f-sheet fc-s-ink"
              strokeWidth="2"
            />
          </svg>
          <div>
            <p className="fc-name">
              <DemoFact fact="name" business={business} marked={marked} />
            </p>
            <p className="fc-line" {...field("/line")}>
              {content.line}
            </p>
          </div>
        </div>
        <p className="fc-header-sheet fc-mono" {...field("/sheet")}>
          {content.sheet}
        </p>
        {content.action && (
          <a
            className="fc-button demo-press fc-header-action"
            href={content.action.href} {...linkProps(content.action.href)}
          >
            <Marked mark={field("/action/label")}>{content.action.label}</Marked>
          </a>
        )}
      </div>
    </header>
  );
}
