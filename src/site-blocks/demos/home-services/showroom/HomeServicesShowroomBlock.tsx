import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { SampleBoard } from "../art/Art";
import type { homeServicesShowroomDefinition } from "./definition";

export function HomeServicesShowroomBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof homeServicesShowroomDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="hs-section hs-showroom">
      <div className="hs-wide">
        <DemoPhoto slot="home-services/showroom" image={content.image} mark={field("/image")} sizes="(max-width: 1200px) 100vw, 1150px" className="hs-showroom-photo">
          <SampleBoard />
        </DemoPhoto>
        <div className="hs-showroom-grid" data-arrive="rise">
          <div>
            <p className="hs-eyebrow" {...field("/eyebrow")}>
              {content.eyebrow}
            </p>
            <h2 id={headingId} className="hs-h2" {...field("/heading")}>
              {content.heading}
            </h2>
            <p className="hs-p" {...field("/text")}>
              {content.text}
            </p>
            <p className="hs-place" {...field("/place")}>
              {content.place}
            </p>
          </div>
          <div className="hs-hours-card">
            <h3 className="hs-h3" {...field("/hoursHeading")}>
              {content.hoursHeading}
            </h3>
            <dl className="hs-hours">
              {content.hours.map((line, index) => (
                <div key={index}>
                  <dt {...field(`/hours/${index}/days`)}>{line.days}</dt>
                  <dd {...field(`/hours/${index}/times`)}>{line.times}</dd>
                </div>
              ))}
            </dl>
            <p className="hs-foot" {...field("/note")}>
              {content.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
