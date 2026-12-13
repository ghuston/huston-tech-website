import { Button } from "@/components/hl/Button";
import { PageHeroInner } from "@/components/hl/PageHero";
import { TextLink } from "@/components/hl/TextLink";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import { resolveHref } from "@/blocks/links";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { pageHeroDefinition } from "./definition";

/** The inner-page hero. The renderer's hero rhythm is its padding, so the glow and ring sit against the wrapper's padded box. */
export function PageHeroBlock({ content, primary }: BlockProps<ContentOf<typeof pageHeroDefinition.fields>>) {
  const intro = content.introLink ? (
    <>
      <Marked mark={field("/intro")}>{content.intro}</Marked>
      <TextLink inline href={content.introLink.href} mark={field("/introLink/label")}>
        {content.introLink.label}
      </TextLink>
      <Marked mark={field("/introAfter")}>{content.introAfter}</Marked>
    </>
  ) : (
    content.intro
  );
  return (
    <section>
      <PageHeroInner
        ringOnTop
        headingLevel={primary ? "h1" : "h2"}
        eyebrow={content.eyebrow}
        title={content.title}
        intro={intro}
        marks={{ eyebrow: field("/eyebrow"), title: field("/title"), intro: content.introLink ? undefined : field("/intro") }}
      >
        {content.cta ? <Button href={resolveHref(content.cta.href)} mark={field("/cta/label")}>{content.cta.label}</Button> : null}
      </PageHeroInner>
    </section>
  );
}
