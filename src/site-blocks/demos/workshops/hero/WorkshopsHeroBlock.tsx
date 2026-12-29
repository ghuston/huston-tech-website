import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { HeroInk } from "../art/Art";
import type { workshopsHeroDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function WorkshopsHeroBlock({ content, anchor, headingId, labelId, primary }: BlockProps<ContentOf<typeof workshopsHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={labelId} className="op-hero">
      <div className="op-hero-dots" aria-hidden="true" />
      <div className="op-wide op-hero-grid">
        <div className="op-hero-words">
          <Heading id={headingId} className="op-h1" {...field("/title")}>
            {content.title}
          </Heading>
          <div className="op-sheet" data-arrive="rise" data-arrive-step="2">
            <p className="op-lede" {...field("/intro")}>
              {content.intro}
            </p>
            {(content.book || content.gift) && (
              <p className="op-action-row">
                {content.book && (
                  <a className="op-button demo-press" href={content.book.href} {...linkProps(content.book.href)}>
                    <Marked mark={field("/book/label")}>{content.book.label}</Marked>
                  </a>
                )}
                {content.gift && (
                  <a className="op-button op-button-ghost demo-press" href={content.gift.href} {...linkProps(content.gift.href)}>
                    <Marked mark={field("/gift/label")}>{content.gift.label}</Marked>
                  </a>
                )}
              </p>
            )}
            <ul className="op-facts">
              {content.facts.map((fact, index) => (
                <li key={index} {...field(`/facts/${index}/text`)}>
                  {fact.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="op-print" data-arrive="rise" data-arrive-step="1">
          <div className="op-print-in">
            <DemoPhoto slot="workshops/hero-ink" slotId="workshops/hero-ink" image={content.image} mark={field("/image")} sizes="(max-width: 56rem) 100vw, 560px" className="op-photo op-photo-43">
              <HeroInk />
            </DemoPhoto>
          </div>
        </div>
      </div>
    </section>
  );
}
