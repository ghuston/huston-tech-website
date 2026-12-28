import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { BathsRoom, FloorsRoom, KitchensRoom } from "../art/Art";
import type { homeServicesChooserDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

const ART = [FloorsRoom, KitchensRoom, BathsRoom] as const;
const SLOTS = ["home-services/floors", "home-services/kitchens", "home-services/baths"] as const;

/**
 * The Floors / Kitchens / Baths chooser. Three native radios in a fieldset: the checked one decides which panel shows
 * (CSS `:has()` in home-services.css), so it works without JavaScript and the arrow keys move between the radios. Every
 * panel's words stay in the HTML; the other panels are `visibility: hidden`, so they are out of the accessibility tree too.
 */
export function HomeServicesChooserBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof homeServicesChooserDefinition.fields>>) {
  const name = `${headingId}-room`;
  return (
    <section id={anchor} aria-labelledby={labelId} className="hs-section hs-chooser-section">
      <div className="hs-wide">
        <div className="hs-chooser-head" data-arrive="rise">
          <p className="hs-eyebrow" {...field("/eyebrow")}>
            {content.eyebrow}
          </p>
          <h2 id={headingId} className="hs-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="hs-p hs-measure" {...field("/text")}>
            {content.text}
          </p>
        </div>
        <fieldset className="hs-chooser" data-arrive="rise" data-arrive-step="2">
          <legend className="hs-chooser-legend" {...field("/legend")}>
            {content.legend}
          </legend>
          <div className="hs-tabs">
            {content.panels.map((panel, index) => (
              <div className="hs-tab" key={index}>
                <input className="hs-radio" type="radio" name={name} id={`${name}-${index}`} value={String(index)} defaultChecked={index === 0} />
                <label htmlFor={`${name}-${index}`} {...field(`/panels/${index}/label`)}>
                  {panel.label}
                </label>
              </div>
            ))}
          </div>
          <div className="hs-panels">
            {content.panels.map((panel, index) => {
              const Art = ART[index] ?? FloorsRoom;
              return (
                <div className="hs-panel" key={index} role="group" aria-labelledby={`${name}-title-${index}`}>
                  <DemoPhoto
                    slot={SLOTS[index] ?? SLOTS[0]}
                    slotId={SLOTS[index] ?? SLOTS[0]}
                    image={panel.image}
                    mark={field(`/panels/${index}/image`)}
                    sizes="(max-width: 56rem) 100vw, 560px"
                    className="hs-panel-photo"
                  >
                    <Art />
                  </DemoPhoto>
                  <div className="hs-panel-body">
                    <h3 id={`${name}-title-${index}`} className="hs-panel-title" {...field(`/panels/${index}/blurb`)}>
                      {panel.blurb}
                    </h3>
                    <p className="hs-p" {...field(`/panels/${index}/text`)}>
                      {panel.text}
                    </p>
                    <table className="hs-ranges">
                      <caption {...field(`/panels/${index}/rowsHeading`)}>{panel.rowsHeading}</caption>
                      <tbody>
                        {panel.rows.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            <th scope="row" {...field(`/panels/${index}/rows/${rowIndex}/item`)}>
                              {row.item}
                            </th>
                            <td>
                              <span className="hs-range" {...field(`/panels/${index}/rows/${rowIndex}/price`)}>
                                {row.price}
                              </span>
                              <span className="hs-time" {...field(`/panels/${index}/rows/${rowIndex}/time`)}>
                                {row.time}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="hs-foot" {...field(`/panels/${index}/footnote`)}>
                      {panel.footnote}
                    </p>
                    <p>
                      <a className="hs-button hs-button-ghost demo-press" href={panel.action.href} {...linkProps(panel.action.href)}>
                        <Marked mark={field(`/panels/${index}/action/label`)}>{panel.action.label}</Marked>
                      </a>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
