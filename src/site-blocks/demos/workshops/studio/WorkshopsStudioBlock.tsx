import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { StudioRoom } from "../art/Art";
import type { workshopsStudioDefinition } from "./definition";

export function WorkshopsStudioBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof workshopsStudioDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="op-section op-ink-band op-studio">
      <div className="op-wide">
        <div className="op-studio-top">
          <div className="op-head" data-arrive="rise">
            <h2 id={headingId} className="op-h2" {...field("/heading")}>
              {content.heading}
            </h2>
            <p className="op-p" {...field("/intro")}>
              {content.intro}
            </p>
          </div>
          <div className="op-room" data-arrive="rise" data-arrive-step="2">
            <DemoPhoto slot="workshops/studio" slotId="workshops/studio" image={content.image} mark={field("/image")} sizes="(max-width: 56rem) 100vw, 640px" className="op-photo op-photo-169">
              <StudioRoom />
            </DemoPhoto>
          </div>
        </div>
        <div className="op-studio-grid">
          <div>
            <h3 className="op-h3" {...field("/teachersHeading")}>
              {content.teachersHeading}
            </h3>
            <ul className="op-teachers">
              {content.teachers.map((teacher, index) => (
                <li key={index} data-arrive="rise" data-arrive-step={index + 1}>
                  <span className="op-initials" {...field(`/teachers/${index}/initials`)}>
                    {teacher.initials}
                  </span>
                  <div>
                    <p className="op-teacher-role" {...field(`/teachers/${index}/role`)}>
                      {teacher.role}
                    </p>
                    <p {...field(`/teachers/${index}/about`)}>{teacher.about}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <ul className="op-notes">
            {content.notes.map((note, index) => (
              <li key={index} data-arrive="rise" data-arrive-step={index + 2}>
                <h3 className="op-h3" {...field(`/notes/${index}/title`)}>
                  {note.title}
                </h3>
                <p {...field(`/notes/${index}/text`)}>{note.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
