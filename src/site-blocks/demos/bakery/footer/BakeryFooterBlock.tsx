import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { bakeryFooterDefinition } from "./definition";
import { DemoContact, DemoFact, DemoHours } from "../../shared/DemoFacts";

export function BakeryFooterBlock({ content, business, marked }: BlockProps<ContentOf<typeof bakeryFooterDefinition.fields>>) {
  return (
    <footer className="nr-footer">
      <div className="nr-wide nr-footer-in">
        <div>
          <p className="nr-name">
            <DemoFact fact="name" business={business} marked={marked} />
          </p>
          <p className="nr-footer-place">
            <DemoFact fact="address" business={business} marked={marked} />
          </p>
        </div>
        <div className="nr-footer-contact">
          <DemoContact by="phone" business={business} marked={marked} />
          <DemoContact by="email" business={business} marked={marked} />
        </div>
        <DemoHours className="nr-footer-hours" business={business} marked={marked} />
      </div>
      <p className="nr-wide nr-allergy" {...field("/allergy")}>
        {content.allergy}
      </p>
    </footer>
  );
}
