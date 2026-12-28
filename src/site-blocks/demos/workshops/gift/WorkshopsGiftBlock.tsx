import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Gifter } from "../on-demand";
import type { workshopsGiftDefinition } from "./definition";
import { DemoContact } from "../../shared/DemoFacts";

export function WorkshopsGiftBlock({ content, anchor, headingId, labelId, business, marked }: BlockProps<ContentOf<typeof workshopsGiftDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="op-section op-stock op-giftsec">
      <div className="op-wide">
        <div className="op-head" data-arrive="rise">
          <h2 id={headingId} className="op-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="op-p" {...field("/intro")}>
            {content.intro}
          </p>
        </div>
        <div className="op-ui op-panel">
          <Gifter content={content} />
        </div>
        <div className="op-nojs">
          <p className="op-p" {...field("/noScript")}>
            {content.noScript}
          </p>
          <p>
            <DemoContact by="phone" className="op-button demo-press" business={business} marked={marked} />
          </p>
        </div>
      </div>
    </section>
  );
}
