import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Booker } from "../on-demand";
import type { workshopsBookDefinition } from "./definition";
import { DemoContact } from "../../shared/DemoFacts";

export function WorkshopsBookBlock({ content, anchor, headingId, labelId, business, marked }: BlockProps<ContentOf<typeof workshopsBookDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="op-section op-book">
      <div className="op-wide">
        <div className="op-head" data-arrive="rise">
          <h2 id={headingId} className="op-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="op-p" {...field("/intro")}>
            {content.intro}
          </p>
        </div>
        <div className="op-ui op-panel">
          <Booker content={content} />
        </div>
        <div className="op-nojs">
          <p className="op-p" {...field("/noScript")}>
            {content.noScript}
          </p>
          <ul className="op-nojs-list">
            {content.classes.map((c, index) => (
              <li key={index}>
                <strong {...field(`/classes/${index}/name`)}>{c.name}</strong>, <span {...field(`/classes/${index}/length`)}>{c.length}</span>.{" "}
                {c.sessions.map((s, i) => (
                  <span key={i}>
                    {i > 0 ? ", " : ""}
                    <span>{s.day}</span> <span {...field(`/classes/${index}/sessions/${i}/time`)}>{s.time}</span>
                  </span>
                ))}
              </li>
            ))}
          </ul>
          <p>
            <DemoContact by="phone" className="op-button demo-press" business={business} marked={marked} />
          </p>
        </div>
      </div>
    </section>
  );
}
