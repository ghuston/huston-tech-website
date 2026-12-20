import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { PastryBox } from "../art/Art";
import { OrderForm } from "./on-demand";
import type { bakeryOrderDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function BakeryOrderBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof bakeryOrderDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="nr-section nr-order">
      <div className="nr-wide nr-order-grid">
        <div className="nr-order-side">
          <h2 id={headingId} className="nr-h2" data-arrive="rise" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="nr-p" data-arrive="rise" data-arrive-step="1" {...field("/intro")}>
            {content.intro}
          </p>
          <ul className="nr-rules" data-arrive="rise" data-arrive-step="2">
            {content.rules.map((rule, index) => (
              <li key={index} {...field(`/rules/${index}/text`)}>
                {rule.text}
              </li>
            ))}
          </ul>
          <p className="nr-order-phone">
            <a href={content.phone.href} {...linkProps(content.phone.href)}>
              <Marked mark={field("/phone/label")}>{content.phone.label}</Marked>
            </a>
          </p>
          <DemoPhoto slot="bakery/pastry-box" slotId="bakery/pastry-box" image={content.image} mark={field("/image")} sizes="(min-width: 62rem) 420px, 100vw" className="nr-box-photo">
            <PastryBox />
          </DemoPhoto>
        </div>
        <div className="nr-card nr-order-card" data-arrive="rise" data-arrive-step="2">
          <OrderForm content={content} />
        </div>
      </div>
    </section>
  );
}
