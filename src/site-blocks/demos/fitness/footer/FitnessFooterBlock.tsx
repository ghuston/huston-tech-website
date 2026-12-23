import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessFooterDefinition } from "./definition";
import { DemoContact, DemoFact } from "../../shared/DemoFacts";

export function FitnessFooterBlock({ content, business, marked }: BlockProps<ContentOf<typeof fitnessFooterDefinition.fields>>) {
  return (
    <footer className="lh-footer">
      <div className="lh-wide lh-footer-in">
        <p className="lh-name">
          <DemoFact fact="name" business={business} marked={marked} />
        </p>
        <p className="lh-footer-contact">
          <DemoFact fact="address" business={business} marked={marked} />
          <DemoContact by="phone" business={business} marked={marked} />
        </p>
      </div>
      <p className="lh-wide lh-health" {...field("/health")}>
        {content.health}
      </p>
    </footer>
  );
}
