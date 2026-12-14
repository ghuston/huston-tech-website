import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { FloorDawn } from "../art/Art";
import type { fitnessDawnDefinition } from "./definition";

export function FitnessDawnBlock({ content, anchor }: BlockProps<ContentOf<typeof fitnessDawnDefinition.fields>>) {
  return (
    <section id={anchor} className="lh-dawn" data-arrive="fade">
      <DemoPhoto slot="fitness/floor-dawn" slotId="fitness/floor-dawn" image={content.image} mark={field("/image")} sizes="100vw" className="lh-dawn-photo">
        <FloorDawn />
      </DemoPhoto>
      <div className="lh-dawn-shade" aria-hidden="true" />
      <p className="lh-wide lh-dawn-line" {...field("/line")}>
        {content.line}
      </p>
    </section>
  );
}
