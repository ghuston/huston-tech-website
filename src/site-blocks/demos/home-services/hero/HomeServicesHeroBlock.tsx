import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { HeroKitchen } from "../art/Art";
import type { homeServicesHeroDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";

export function HomeServicesHeroBlock({ content, anchor, headingId, labelId, primary }: BlockProps<ContentOf<typeof homeServicesHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={labelId} className="hs-hero">
      <div className="hs-wide hs-hero-grid">
        <div className="hs-hero-copy">
          <Heading id={headingId} className="hs-h1" {...field("/title")}>
            {content.title}
          </Heading>
          <p className="hs-lede" {...field("/intro")}>
            {content.intro}
          </p>
          <p className="hs-hero-action">
            {content.action && (
              <a className="hs-button demo-press" href={content.action.href} {...linkProps(content.action.href)}>
                <Marked mark={field("/action/label")}>{content.action.label}</Marked>
              </a>
            )}
            <span className="hs-note" {...field("/note")}>
              {content.note}
            </span>
          </p>
        </div>
        <div className="hs-hero-visual">
        <DemoPhoto
          slot="home-services/hero-kitchen"
          slotId="home-services/hero-kitchen"
          image={content.image}
          mark={field("/image")}
          sizes="(max-width: 62rem) 100vw, 640px"
          className="hs-hero-photo"
        >
          <HeroKitchen />
        </DemoPhoto>
        <div className="hs-swatches" aria-hidden="true">
          <span className="hs-sw hs-sw-1" />
          <span className="hs-sw hs-sw-2" />
          <span className="hs-sw hs-sw-3" />
          <span className="hs-sw hs-sw-4" />
        </div>
        </div>
      </div>
    </section>
  );
}
