import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { HeroCase } from "../art/Art";
import { OpenNow } from "./OpenNow";
import type { bakeryHeroDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function BakeryHeroBlock({ content, anchor, headingId, labelId, primary }: BlockProps<ContentOf<typeof bakeryHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={labelId} className="nr-hero">
      <div className="nr-wide nr-hero-grid">
        <div className="nr-hero-copy">
          <Heading id={headingId} className="nr-h1 nr-in" data-i="0" {...field("/title")}>
            {content.title}
          </Heading>
          <p className="nr-lede nr-in" data-i="1" {...field("/intro")}>
            {content.intro}
          </p>
          <div className="nr-open nr-in" data-i="2">
            <OpenNow openText={content.openText} closedText={content.closedText} />
          </div>
          {(content.bakeAction || content.orderAction) && (
            <p className="nr-action-row nr-in" data-i="3">
              {content.bakeAction && (
                <a className="nr-button demo-press" href={content.bakeAction.href} {...linkProps(content.bakeAction.href)}>
                  <Marked mark={field("/bakeAction/label")}>{content.bakeAction.label}</Marked>
                </a>
              )}
              {content.orderAction && (
                <a className="nr-button nr-button-ghost demo-press" href={content.orderAction.href} {...linkProps(content.orderAction.href)}>
                  <Marked mark={field("/orderAction/label")}>{content.orderAction.label}</Marked>
                </a>
              )}
            </p>
          )}
        </div>
        <div className="nr-hero-photo-wrap nr-in" data-i="2">
          <DemoPhoto slot="bakery/hero-case" slotId="bakery/hero-case" image={content.image} mark={field("/image")} sizes="(min-width: 62rem) 560px, 100vw" className="nr-hero-photo">
            <HeroCase />
          </DemoPhoto>
        </div>
      </div>
    </section>
  );
}
