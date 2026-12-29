import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { HeroWindowArt } from "../art/Art";
import { SameSideMark } from "../mark/SameSideMark";
import type { therapyHeroDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function TherapyHeroBlock({ content, anchor, headingId, labelId, primary }: BlockProps<ContentOf<typeof therapyHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={labelId} className="ss-hero">
      <div className="ss-wide">
        <SameSideMark drift className="ss-mark-hero" />
        <Heading id={headingId} className="ss-h1 ss-in ss-in-1" {...field("/title")}>
          {content.title}
        </Heading>
        <div className="ss-col ss-hero-copy">
          <p className="ss-lede ss-in ss-in-2" {...field("/intro")}>
            {content.intro}
          </p>
          {content.action && (
            <p className="ss-in ss-in-3">
              <a className="ss-button demo-press" href={content.action.href} {...linkProps(content.action.href)}>
                <Marked mark={field("/action/label")}>{content.action.label}</Marked>
              </a>
            </p>
          )}
          <p className="ss-note ss-in ss-in-3" {...field("/note")}>
            {content.note}
          </p>
        </div>
      </div>
      <div className="ss-break ss-in ss-in-4">
        <DemoPhoto slot="therapy/hero-window" slotId="therapy/hero-window" image={content.image} mark={field("/image")} sizes="(max-width: 1200px) 100vw, 1200px" className="ss-photo ss-photo-hero">
          <HeroWindowArt />
        </DemoPhoto>
      </div>
    </section>
  );
}
