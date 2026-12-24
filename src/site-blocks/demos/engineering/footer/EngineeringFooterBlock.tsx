import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import { DemoContact, DemoFact } from "../../shared/DemoFacts";
import type { ContentOf } from "@/blocks/schema";
import type { engineeringFooterDefinition } from "./definition";

export function EngineeringFooterBlock({
  content,
  business,
  marked,
}: BlockProps<ContentOf<typeof engineeringFooterDefinition.fields>>) {
  return (
    <footer className="fc-footer">
      <div className="fc-wrap fc-footer-grid">
        <div>
          <p className="fc-name">
            <DemoFact fact="name" business={business} marked={marked} />
          </p>
          <p className="fc-mono fc-footer-license" {...field("/license")}>
            {content.license}
          </p>
        </div>
        <p className="fc-footer-contact fc-mono">
          <DemoFact fact="address" business={business} marked={marked} className="fc-footer-place" />
          <DemoContact by="phone" business={business} marked={marked} />
          <DemoContact by="email" business={business} marked={marked} />
        </p>
        <p className="fc-footer-note" {...field("/note")}>
          {content.note}
        </p>
      </div>
    </footer>
  );
}
