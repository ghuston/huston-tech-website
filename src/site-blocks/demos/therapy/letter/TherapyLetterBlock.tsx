import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { PlantSillArt } from "../art/Art";
import { MarkedHeading } from "../mark/SameSideMark";
import type { therapyLetterDefinition } from "./definition";

export function TherapyLetterBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof therapyLetterDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="ss-section ss-band">
      <div className="ss-wide ss-letter">
        <div className="ss-letter-copy" data-arrive="fade">
          <MarkedHeading>
            <h2 id={headingId} className="ss-h2" {...field("/heading")}>
              {content.heading}
            </h2>
          </MarkedHeading>
          {content.paragraphs.map((paragraph, index) => (
            <p key={index} className="ss-p" {...field(`/paragraphs/${index}/text`)}>
              {paragraph.text}
            </p>
          ))}
        </div>
        <div className="ss-letter-photo" data-arrive="fade" data-arrive-step="2">
          <DemoPhoto slot="therapy/plant-sill" slotId="therapy/plant-sill" image={content.image} mark={field("/image")} sizes="(max-width: 900px) 70vw, 380px" className="ss-photo ss-photo-portrait">
            <PlantSillArt />
          </DemoPhoto>
        </div>
      </div>
    </section>
  );
}
