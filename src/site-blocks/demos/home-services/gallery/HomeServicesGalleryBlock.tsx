import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { FloorDetail, HardwareDetail, TileDetail, VanityDetail } from "../art/Art";
import type { homeServicesGalleryDefinition } from "./definition";

const ART = [HardwareDetail, TileDetail, FloorDetail, VanityDetail] as const;
const SLOTS = ["home-services/detail-hardware", "home-services/detail-tile", "home-services/detail-floor", "home-services/detail-vanity"] as const;

export function HomeServicesGalleryBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof homeServicesGalleryDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="hs-section hs-gallery-section">
      <div className="hs-wide">
        <h2 id={headingId} className="hs-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <ul className="hs-mosaic">
          {content.items.map((item, index) => {
            const Art = ART[index] ?? HardwareDetail;
            return (
              <li key={index} className={`hs-mosaic-item hs-mosaic-${index + 1}`} data-arrive="rise" data-arrive-step={String(index + 1)}>
                <DemoPhoto
                  // A photo added after the first four has no placeholder file of its own.
                  slot={SLOTS[index] ?? "home-services/detail-more"}
                  slotId={SLOTS[index]}
                  image={item.image}
                  mark={field(`/items/${index}/image`)}
                  sizes="(max-width: 48rem) 50vw, 420px"
                  className="hs-mosaic-photo"
                >
                  <Art />
                </DemoPhoto>
                <p className="hs-tag" {...field(`/items/${index}/caption`)}>
                  {item.caption}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
