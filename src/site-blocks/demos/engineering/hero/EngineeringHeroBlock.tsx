import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import { DemoFact } from "../../shared/DemoFacts";
import type { ContentOf } from "@/blocks/schema";
import { SitePlanLayers } from "../art/Art";
import type { engineeringHeroDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function EngineeringHeroBlock({
  content,
  anchor,
  headingId,
  labelId,
  primary,
  business,
  marked,
}: BlockProps<ContentOf<typeof engineeringHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={labelId} className="fc-hero">
      <div className="fc-wrap">
        <div className="fc-hero-grid">
          <div className="fc-hero-copy">
            <Heading
              id={headingId}
              className="fc-h1 fc-in"
              {...field("/title")}
            >
              {content.title}
            </Heading>
            <p className="fc-lede fc-in" {...field("/intro")}>
              {content.intro}
            </p>
            {content.action && (
              <p className="fc-in">
                <a className="fc-button demo-press" href={content.action.href} {...linkProps(content.action.href)}>
                  <Marked mark={field("/action/label")}>
                    {content.action.label}
                  </Marked>
                </a>
              </p>
            )}
            <p className="fc-note fc-mono fc-in" {...field("/note")}>
              {content.note}
            </p>
          </div>
          <div className="fc-plan">
            <div className="fc-plan-art" aria-hidden="true">
              <SitePlanLayers />
              <p
                className="fc-plan-label fc-plan-title fc-mono"
                {...field("/planTitle")}
              >
                {content.planTitle}
              </p>
              <p
                className="fc-plan-label fc-plan-pad fc-mono"
                {...field("/planPad")}
              >
                {content.planPad}
              </p>
              <p
                className="fc-plan-label fc-plan-length fc-mono"
                {...field("/planLength")}
              >
                {content.planLength}
              </p>
              <p
                className="fc-plan-label fc-plan-rev fc-mono"
                {...field("/planRevision")}
              >
                {content.planRevision}
              </p>
            </div>
            <dl className="fc-titleblock hl-pairs">
              <div className="fc-titleblock-cell">
                <dt className="fc-mono" {...field("/preparedLabel")}>
                  {content.preparedLabel}
                </dt>
                <dd>
                  <DemoFact fact="name" business={business} marked={marked} />
                </dd>
              </div>
              {content.titleBlock.map((cell, index) => (
                <div key={index} className="fc-titleblock-cell">
                  <dt
                    className="fc-mono"
                    {...field(`/titleBlock/${index}/label`)}
                  >
                    {cell.label}
                  </dt>
                  <dd {...field(`/titleBlock/${index}/value`)}>{cell.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
