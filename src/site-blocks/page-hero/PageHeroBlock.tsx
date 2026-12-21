import { ActionLink } from "@/components/hl/ActionLink";
import { PageHeroInner } from "@/components/hl/PageHero";
import { TextLink } from "@/components/hl/TextLink";
import { TRY_IT } from "@/edit-mode/try-it-build";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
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
  const opensTryIt = content.cta?.href.startsWith("/?try-it") === true;
  const useFallback = opensTryIt && !TRY_IT;
  const action = useFallback ? content.fallbackCta : content.cta;
  const actionPointer = useFallback ? "/fallbackCta/label" : "/cta/label";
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
        {action ? <ActionLink action={action} fallback="button" mark={field(actionPointer)} /> : null}
      </PageHeroInner>
    </section>
  );
}
