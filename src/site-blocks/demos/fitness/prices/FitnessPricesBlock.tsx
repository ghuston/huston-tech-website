import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { fitnessPricesDefinition } from "./definition";

export function FitnessPricesBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof fitnessPricesDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-section lh-tint">
      <div className="lh-wide">
        <h2 id={headingId} className="lh-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <ul className="lh-plans">
          {content.plans.map((plan, index) => (
            <li key={index} className="demo-lift" data-arrive="rise" data-arrive-step={index + 1}>
              <h3 className="lh-plan-name" {...field(`/plans/${index}/name`)}>
                {plan.name}
              </h3>
              <p className="lh-plan-price">
                <span className="lh-amount" {...field(`/plans/${index}/price`)}>
                  {plan.price}
                </span>{" "}
                <span className="lh-per" {...field(`/plans/${index}/per`)}>
                  {plan.per}
                </span>
              </p>
              <p {...field(`/plans/${index}/detail`)}>{plan.detail}</p>
            </li>
          ))}
        </ul>
        <p className="lh-p lh-plan-note" {...field("/note")}>
          {content.note}
        </p>
      </div>
    </section>
  );
}
