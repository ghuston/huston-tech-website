import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { Espresso, MorningBun, RyeLoaves } from "../art/Art";
import type { bakeryMenuDefinition } from "./definition";

export function BakeryMenuBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof bakeryMenuDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="nr-section nr-menu">
      <div className="nr-wide">
        <div className="nr-menu-head">
          <div>
            <h2 id={headingId} className="nr-h2" data-arrive="rise" {...field("/heading")}>
              {content.heading}
            </h2>
            <p className="nr-p" data-arrive="rise" data-arrive-step="1" {...field("/intro")}>
              {content.intro}
            </p>
          </div>
          <div className="nr-menu-photos" data-arrive="rise" data-arrive-step="2">
            <DemoPhoto slot="bakery/morning-bun" slotId="bakery/morning-bun" image={content.bunImage} mark={field("/bunImage")} sizes="(min-width: 62rem) 280px, 33vw" className="nr-snap nr-snap-bun">
              <MorningBun />
            </DemoPhoto>
            <DemoPhoto slot="bakery/rye-loaves" slotId="bakery/rye-loaves" image={content.loavesImage} mark={field("/loavesImage")} sizes="(min-width: 62rem) 280px, 33vw" className="nr-snap nr-snap-loaves">
              <RyeLoaves />
            </DemoPhoto>
            <DemoPhoto slot="bakery/espresso" slotId="bakery/espresso" image={content.espressoImage} mark={field("/espressoImage")} sizes="(min-width: 62rem) 280px, 33vw" className="nr-snap nr-snap-espresso">
              <Espresso />
            </DemoPhoto>
          </div>
        </div>
        <div className="nr-card nr-menu-card" data-arrive="rise" data-arrive-step="3">
          {content.sections.map((section, sectionIndex) => {
            const sectionId = `${headingId}-s${sectionIndex}`;
            // Two parts of the menu with one name would be two regions a screen reader can't tell apart, so the later one is none.
            const repeats = [content.heading, ...content.sections.slice(0, sectionIndex).map((earlier) => earlier.name)].some((name) => name.trim().toLowerCase() === section.name.trim().toLowerCase());
            return (
              <section key={sectionIndex} className="nr-msec" aria-labelledby={repeats ? undefined : sectionId}>
                <h3 id={sectionId} className="nr-h3" {...field(`/sections/${sectionIndex}/name`)}>
                  {section.name}
                </h3>
                {section.note === undefined ? null : (
                  <p className="nr-msec-note" {...field(`/sections/${sectionIndex}/note`)}>
                    {section.note}
                  </p>
                )}
                <ul className="nr-mlist">
                  {section.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="nr-mitem">
                      <p className="nr-mline">
                        <span className="nr-mname" {...field(`/sections/${sectionIndex}/items/${itemIndex}/name`)}>
                          {item.name}
                        </span>{" "}
                        <span className="nr-leader" aria-hidden="true" />{" "}
                        <span className="nr-price" {...field(`/sections/${sectionIndex}/items/${itemIndex}/price`)}>
                          {item.price}
                        </span>
                      </p>
                      {item.description === undefined ? null : (
                        <p className="nr-mdesc" {...field(`/sections/${sectionIndex}/items/${itemIndex}/description`)}>
                          {item.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <p className="nr-table-note" {...field("/note")}>
          {content.note}
        </p>
      </div>
    </section>
  );
}
