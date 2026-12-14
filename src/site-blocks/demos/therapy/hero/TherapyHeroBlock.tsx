import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { ChairByWindow } from "../art/Art";
import type { therapyHeroDefinition } from "./definition";

export function TherapyHeroBlock({ content, anchor, headingId, primary }: BlockProps<ContentOf<typeof therapyHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={headingId} className="ss-hero">
      <div className="ss-wide">
        <Heading id={headingId} className="ss-h1" {...field("/title")}>
          {content.title}
        </Heading>
        <div className="ss-col ss-hero-copy">
          <p className="ss-lede" {...field("/intro")}>
            {content.intro}
          </p>
          <p>
            <a className="ss-button" href={content.action.href}>
              <Marked mark={field("/action/label")}>{content.action.label}</Marked>
            </a>
          </p>
          <p className="ss-note" {...field("/note")}>
            {content.note}
          </p>
        </div>
        <DemoPhoto slot="therapy/hero" image={content.image} mark={field("/image")} sizes="(max-width: 1000px) 100vw, 960px" className="ss-photo ss-photo-wide">
          <ChairByWindow />
        </DemoPhoto>
      </div>
    </section>
  );
}
