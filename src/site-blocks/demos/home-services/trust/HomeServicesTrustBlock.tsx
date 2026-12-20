import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeServicesTrustDefinition } from "./definition";

export function HomeServicesTrustBlock({ content, anchor }: BlockProps<ContentOf<typeof homeServicesTrustDefinition.fields>>) {
  return (
    <section id={anchor} aria-label="License and insurance" className="hs-section hs-trust-section">
      <div className="hs-wide">
        <div className="hs-trust" data-arrive="rise">
          <p className="hs-trust-line" {...field("/line")}>
            {content.line}
          </p>
          <p className="hs-trust-text" {...field("/text")}>
            {content.text}
          </p>
        </div>
      </div>
    </section>
  );
}
