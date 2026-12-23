import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { SameSideMark } from "../mark/SameSideMark";
import type { therapyFooterDefinition } from "./definition";
import { DemoContact, DemoFact } from "../../shared/DemoFacts";

export function TherapyFooterBlock({ content, business, marked }: BlockProps<ContentOf<typeof therapyFooterDefinition.fields>>) {
  return (
    <footer className="ss-footer">
      <div className="ss-wide ss-footer-in">
        <div className="ss-brand">
          <SameSideMark className="ss-mark-small" />
          <div>
          <p className="ss-name">
            <DemoFact fact="name" business={business} marked={marked} />
          </p>
          <p className="ss-license" {...field("/license")}>
            {content.license}
          </p>
          </div>
        </div>
        <p className="ss-footer-contact">
          <DemoFact fact="address" business={business} marked={marked} />
          <DemoContact by="phone" business={business} marked={marked} />
        </p>
      </div>
      <p className="ss-wide ss-emergency" {...field("/emergency")}>
        {content.emergency}
      </p>
    </footer>
  );
}
