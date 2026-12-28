import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Frame } from "../Frame";
import { Tab } from "../Tab";
import { DrawingsOnTable } from "../art/Art";
import type { engineeringChecklistDefinition } from "./definition";

export function EngineeringChecklistBlock({
  content,
  anchor,
  headingId,
  labelId,
}: BlockProps<ContentOf<typeof engineeringChecklistDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <div className="fc-ruler" data-arrive="ruler" aria-hidden="true" />
        <Tab sheet={content.sheet} />
        <div className="fc-section-body fc-checklist-grid" data-arrive="slide">
          <div>
            <h2 id={headingId} className="fc-h2" {...field("/heading")}>
              {content.heading}
            </h2>
            <p className="fc-lede" {...field("/intro")}>
              {content.intro}
            </p>
            <ul className="fc-checks">
              {content.items.map((item, index) => (
                <li key={index} {...field(`/items/${index}/text`)}>
                  {item.text}
                </li>
              ))}
            </ul>
            <p className="fc-note-box" {...field("/note")}>
              {content.note}
            </p>
          </div>
          <Frame
            slot="engineering/drawings"
            image={content.image}
            imagePointer="/image"
            logPointer="/photoLog"
            log={content.photoLog}
            sizes="(max-width: 960px) 100vw, 380px"
            shape="fc-shape-43"
          >
            <DrawingsOnTable />
          </Frame>
        </div>
      </div>
    </section>
  );
}
