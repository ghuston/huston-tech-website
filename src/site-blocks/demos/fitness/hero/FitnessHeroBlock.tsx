import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { HeroBarbell } from "../art/Art";
import type { fitnessHeroDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function FitnessHeroBlock({ content, anchor, headingId, labelId, primary }: BlockProps<ContentOf<typeof fitnessHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-hero">
      <DemoPhoto slot="fitness/hero-barbell" slotId="fitness/hero-barbell" image={content.image} mark={field("/image")} sizes="100vw" className="lh-hero-photo">
        <HeroBarbell />
      </DemoPhoto>
      <div className="lh-hero-shade" aria-hidden="true" />
      <div className="lh-wide lh-hero-copy">
        <Heading id={headingId} className="lh-h1 lh-in" data-i="0" {...field("/title")}>
          {content.title}
        </Heading>
        <p className="lh-lede lh-in" data-i="2" {...field("/intro")}>
          {content.intro}
        </p>
        <p className="lh-action-row lh-in" data-i="3">
          {content.action && (
            <a className="lh-button demo-press" href={content.action.href} {...linkProps(content.action.href)}>
              <Marked mark={field("/action/label")}>{content.action.label}</Marked>
            </a>
          )}
          <span className="lh-note" {...field("/note")}>
            {content.note}
          </span>
        </p>
      </div>
      <ul className="lh-wide lh-facts lh-in" data-i="4">
        {content.facts.map((fact, index) => (
          <li key={index}>
            <span className="lh-fact-num" {...field(`/facts/${index}/number`)}>
              {fact.number}
            </span>
            <span className="lh-fact-label" {...field(`/facts/${index}/label`)}>
              {fact.label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
