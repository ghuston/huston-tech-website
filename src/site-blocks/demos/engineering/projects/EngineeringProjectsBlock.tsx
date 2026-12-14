import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Tab } from "../Tab";
import type { engineeringProjectsDefinition } from "./definition";

export function EngineeringProjectsBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof engineeringProjectsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <Tab sheet={content.sheet} />
        <div className="fc-section-body">
          <h2 id={headingId} className="fc-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="fc-lede" {...field("/intro")}>
            {content.intro}
          </p>
          <ul className="fc-projects">
            {content.projects.map((project, index) => (
              <li key={index} className="fc-project">
                <h3 className="fc-h3" {...field(`/projects/${index}/type`)}>
                  {project.type}
                </h3>
                <p className="fc-facts fc-mono">
                  <span {...field(`/projects/${index}/size`)}>{project.size}</span>
                  <span {...field(`/projects/${index}/city`)}>{project.city}</span>
                </p>
                <p {...field(`/projects/${index}/scope`)}>{project.scope}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
