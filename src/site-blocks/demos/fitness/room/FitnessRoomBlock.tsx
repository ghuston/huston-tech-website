import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { Chalk, Plates, Racks } from "../art/Art";
import type { fitnessRoomDefinition } from "./definition";

const SLOTS = [
  { slot: "fitness/room-racks", Art: Racks },
  { slot: "fitness/room-chalk", Art: Chalk },
  { slot: "fitness/room-plates", Art: Plates },
];

export function FitnessRoomBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof fitnessRoomDefinition.fields>>) {
  const sizes = "(max-width: 700px) 100vw, 33vw";
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-section lh-room">
      <div className="lh-wide">
        <h2 id={headingId} className="lh-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <div className="lh-room-grid">
          {content.photos.map((photo, index) => {
            const { slot, Art } = SLOTS[index % SLOTS.length]!;
            return (
              <figure key={index} data-arrive="rise" data-arrive-step={index + 1}>
                <DemoPhoto slot={slot} slotId={slot} image={photo.image} mark={field(`/photos/${index}/image`)} sizes={sizes} className="lh-photo">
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
