import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { Floor, Plates, Racks } from "../art/Art";
import type { fitnessRoomDefinition } from "./definition";

const SLOTS = [
  { slot: "fitness/racks", Art: Racks },
  { slot: "fitness/plates", Art: Plates },
  { slot: "fitness/floor", Art: Floor },
];

export function FitnessRoomBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof fitnessRoomDefinition.fields>>) {
  const sizes = "(max-width: 700px) 100vw, 400px";
  return (
    <section id={anchor} aria-labelledby={headingId} className="lh-section lh-room">
      <div className="lh-wide">
        <h2 id={headingId} className="lh-h2" {...field("/heading")}>
          {content.heading}
        </h2>
        <div className="lh-room-grid">
          {content.photos.map((photo, index) => {
            const { slot, Art } = SLOTS[index] ?? SLOTS[0]!;
            return (
              <figure key={index}>
                <DemoPhoto slot={slot} image={photo.image} mark={field(`/photos/${index}/image`)} sizes={sizes} className="lh-photo">
                  <Art />
                </DemoPhoto>
                <figcaption {...field(`/photos/${index}/caption`)}>{photo.caption}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
