import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { Frame } from "../Frame";
import { Tab } from "../Tab";
import { DrainageChannel } from "../art/Art";
import type { engineeringProjectsDefinition } from "./definition";

export function EngineeringProjectsBlock({
  content,
  anchor,
  headingId,
  labelId,
}: BlockProps<ContentOf<typeof engineeringProjectsDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="fc-section">
      <div className="fc-wrap fc-section-grid">
        <div className="fc-ruler" data-arrive="ruler" aria-hidden="true" />
        <Tab sheet={content.sheet} />
        <div className="fc-section-body" data-arrive="slide">
          <h2 id={headingId} className="fc-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="fc-lede" {...field("/intro")}>
            {content.intro}
          </p>
          <div className="fc-projects-grid">
            <Frame
              slot="engineering/drainage"
              image={content.image}
              imagePointer="/image"
              logPointer="/photoLog"
              log={content.photoLog}
              sizes="(max-width: 960px) 100vw, 380px"
              shape="fc-shape-43"
              className="fc-projects-photo"
            >
              <DrainageChannel />
            </Frame>
            <ul className="fc-projects">
              {content.projects.map((project, index) => (
                <li key={index} className="fc-project">
                  <p
                    className="fc-project-size"
                    {...field(`/projects/${index}/size`)}
                  >
                    {project.size}
                  </p>
                  <div>
                    <h3 className="fc-h3" {...field(`/projects/${index}/type`)}>
                      {project.type}
                    </h3>
                    <p
                      className="fc-project-city fc-mono"
                      {...field(`/projects/${index}/city`)}
                    >
                      {project.city}
                    </p>
                    <p {...field(`/projects/${index}/scope`)}>
                      {project.scope}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
