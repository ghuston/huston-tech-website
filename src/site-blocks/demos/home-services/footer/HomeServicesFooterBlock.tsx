import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import { DemoContact, DemoFact } from "../../shared/DemoFacts";
import type { ContentOf } from "@/blocks/schema";
import type { homeServicesFooterDefinition } from "./definition";

export function HomeServicesFooterBlock({ content, business, marked }: BlockProps<ContentOf<typeof homeServicesFooterDefinition.fields>>) {
  return (
    <footer className="hs-footer">
      <div className="hs-wide hs-footer-in">
        <div>
          <p className="hs-footer-name">
            <DemoFact fact="name" business={business} marked={marked} />
          </p>
          <p className="hs-footer-small" {...field("/license")}>
            {content.license}
          </p>
          <small className="hs-footer-small hs-footer-note" {...field("/note")}>
            {content.note}
          </small>
        </div>
        <p className="hs-footer-contact">
          <span {...field("/place")}>{content.place}</span>
          <DemoContact by="phone" business={business} marked={marked} />
        </p>
      </div>
    </footer>
  );
}
