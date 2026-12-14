import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { Tab } from "../Tab";
import { DrawingsOnTable } from "../art/Art";
import type { engineeringChecklistDefinition } from "./definition";

export function EngineeringChecklistBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof engineeringChecklistDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <Tab sheet={content.sheet} />
        <div className="fc-section-body fc-checklist-grid">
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
          <DemoPhoto slot="engineering/table" image={content.image} mark={field("/image")} sizes="(max-width: 960px) 100vw, 380px" className="fc-photo fc-photo-table">
            <DrawingsOnTable />
          </DemoPhoto>
        </div>
      </div>
    </section>
  );
}
