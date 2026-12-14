import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { Floor, Plates, Racks } from "../art/Art";
import type { fitnessRoomDefinition } from "./definition";

export function FitnessRoomBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof fitnessRoomDefinition.fields>>) {
  const sizes = "(max-width: 700px) 100vw, 400px";
  return (
    <section id={anchor} aria-labelledby={headingId} className="lh-section lh-room">
      <div className="lh-wide">
        <h2 id={headingId} className="lh-h2" {...field("/heading")}>
          {content.heading}
        </h2>
        <div className="lh-room-grid">
          <figure>
            <DemoPhoto slot="fitness/racks" image={content.racksImage} mark={field("/racksImage")} sizes={sizes} className="lh-photo">
              <Racks />
            </DemoPhoto>
            <figcaption {...field("/racksCaption")}>{content.racksCaption}</figcaption>
          </figure>
          <figure>
            <DemoPhoto slot="fitness/plates" image={content.platesImage} mark={field("/platesImage")} sizes={sizes} className="lh-photo">
              <Plates />
            </DemoPhoto>
            <figcaption {...field("/platesCaption")}>{content.platesCaption}</figcaption>
          </figure>
          <figure>
            <DemoPhoto slot="fitness/floor" image={content.floorImage} mark={field("/floorImage")} sizes={sizes} className="lh-photo">
              <Floor />
            </DemoPhoto>
            <figcaption {...field("/floorCaption")}>{content.floorCaption}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
