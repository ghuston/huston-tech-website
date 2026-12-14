import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { BathsRoom, FloorsRoom, KitchensRoom } from "../art/Art";
import type { homeServicesRoomDefinition } from "./definition";

const ART = { floors: FloorsRoom, kitchens: KitchensRoom, baths: BathsRoom } as const;

export function HomeServicesRoomBlock({ content, variant, anchor, headingId }: BlockProps<ContentOf<typeof homeServicesRoomDefinition.fields>>) {
  const kind = variant === "kitchens" || variant === "baths" ? variant : "floors";
  const Art = ART[kind];
  return (
    <section id={anchor} aria-labelledby={headingId} className="hs-section hs-room-section">
      <div className={`hs-wide hs-room hs-room-${kind}`}>
        <DemoPhoto slot={`home-services/${kind}-room`} image={content.image} mark={field("/image")} sizes="(max-width: 900px) 100vw, 560px" className="hs-room-photo">
          <Art />
        </DemoPhoto>
        <div className="hs-room-body">
          <h2 id={headingId} className="hs-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="hs-p" {...field("/text")}>
            {content.text}
          </p>
          <table className="hs-ranges">
            <caption {...field("/rowsHeading")}>{content.rowsHeading}</caption>
            <tbody>
              {content.rows.map((row, index) => (
                <tr key={index}>
                  <th scope="row" {...field(`/rows/${index}/item`)}>
                    {row.item}
                  </th>
                  <td>
                    <span className="hs-range" {...field(`/rows/${index}/range`)}>
                      {row.range}
                    </span>
                    <span className="hs-time" {...field(`/rows/${index}/time`)}>
                      {row.time}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hs-foot" {...field("/footnote")}>
            {content.footnote}
          </p>
          <p>
            <a className="hs-button hs-button-ghost" href={content.action.href}>
              <Marked mark={field("/action/label")}>{content.action.label}</Marked>
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
