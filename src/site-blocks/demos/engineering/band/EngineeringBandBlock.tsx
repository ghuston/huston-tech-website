import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Frame } from "../Frame";
import { AerialLots } from "../art/Art";
import type { engineeringBandDefinition } from "./definition";

export function EngineeringBandBlock({
  content,
  anchor,
}: BlockProps<ContentOf<typeof engineeringBandDefinition.fields>>) {
  return (
    <section
      id={anchor}
      aria-label="Photo of a graded site"
      className="fc-band"
    >
      <div className="fc-wrap" data-arrive="fade">
        <Frame
          slot="engineering/aerial-lots"
          image={content.image}
          imagePointer="/image"
          logPointer="/photoLog"
          log={content.photoLog}
          sizes="(max-width: 1200px) 100vw, 1184px"
          shape="fc-shape-wide"
        >
          <AerialLots />
        </Frame>
      </div>
    </section>
  );
}
