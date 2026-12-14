import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { SitePlan } from "../art/Art";
import type { engineeringHeroDefinition } from "./definition";

export function EngineeringHeroBlock({ content, anchor, headingId, primary }: BlockProps<ContentOf<typeof engineeringHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={headingId} className="fc-hero">
      <div className="fc-wrap">
        <div className="fc-hero-grid">
          <div className="fc-hero-copy">
            <Heading id={headingId} className="fc-h1" {...field("/title")}>
              {content.title}
            </Heading>
            <p className="fc-lede" {...field("/intro")}>
              {content.intro}
            </p>
            <p>
              <a className="fc-button" href={content.action.href}>
                <Marked mark={field("/action/label")}>{content.action.label}</Marked>
              </a>
            </p>
            <p className="fc-note fc-mono" {...field("/note")}>
              {content.note}
            </p>
          </div>
          <DemoPhoto slot="engineering/hero" image={content.image} mark={field("/image")} sizes="(max-width: 960px) 100vw, 560px" className="fc-photo fc-photo-hero">
            <SitePlan />
          </DemoPhoto>
        </div>
        <dl className="fc-titleblock">
          {content.titleBlock.map((cell, index) => (
            <div key={index} className="fc-titleblock-cell">
              <dt className="fc-mono" {...field(`/titleBlock/${index}/label`)}>
                {cell.label}
              </dt>
              <dd {...field(`/titleBlock/${index}/value`)}>{cell.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
