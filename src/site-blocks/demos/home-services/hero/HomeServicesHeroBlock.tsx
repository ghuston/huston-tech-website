import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { BathsClose, FloorsClose, KitchensClose } from "../art/Art";
import type { homeServicesHeroDefinition } from "./definition";

const ART = [FloorsClose, KitchensClose, BathsClose] as const;
const SLOTS = ["home-services/hero-floors", "home-services/hero-kitchens", "home-services/hero-baths"] as const;

export function HomeServicesHeroBlock({ content, anchor, headingId, primary }: BlockProps<ContentOf<typeof homeServicesHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={headingId} className="hs-hero">
      <div className="hs-wide">
        <div className="hs-hero-top">
          <Heading id={headingId} className="hs-h1" {...field("/title")}>
            {content.title}
          </Heading>
          <div className="hs-hero-copy">
            <p className="hs-lede" {...field("/intro")}>
              {content.intro}
            </p>
            <p className="hs-hero-action">
              <a className="hs-button" href={content.action.href}>
                <Marked mark={field("/action/label")}>{content.action.label}</Marked>
              </a>
              <span className="hs-note" {...field("/note")}>
                {content.note}
              </span>
            </p>
          </div>
        </div>
        <p className="hs-chooser-label" {...field("/chooserHeading")}>
          {content.chooserHeading}
        </p>
        <ul className="hs-chooser">
          {content.choices.map((choice, index) => {
            const Art = ART[index] ?? FloorsClose;
            return (
              <li key={index}>
                <a className="hs-choice" href={choice.href}>
                  <DemoPhoto
                    slot={SLOTS[index] ?? SLOTS[0]}
                    image={choice.image}
                    mark={field(`/choices/${index}/image`)}
                    sizes="(max-width: 800px) 100vw, 380px"
                    className="hs-choice-photo"
                  >
                    <Art />
                  </DemoPhoto>
                  <span className="hs-choice-body">
                    <span className="hs-choice-name" {...field(`/choices/${index}/label`)}>
                      {choice.label}
                    </span>
                    <span className="hs-choice-text" {...field(`/choices/${index}/text`)}>
                      {choice.text}
                    </span>
                    <span className="hs-choice-more">
                      <span {...field(`/choices/${index}/more`)}>{choice.more}</span>
                      <span aria-hidden="true"> &darr;</span>
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
