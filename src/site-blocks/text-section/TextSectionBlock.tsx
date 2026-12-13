import { Button } from "@/components/hl/Button";
import { Container } from "@/components/hl/Container";
import { FadingDivider } from "@/components/hl/FadingDivider";
import { TextLink } from "@/components/hl/TextLink";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import { resolveHref } from "@/blocks/links";
import { Text } from "@/components/ui/Text";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { textSectionDefinition } from "./definition";

const paragraphClass = { intro: "mt-5 max-w-intro text-body", measure: "mt-5 max-w-measure text-body" } as const;

export function TextSectionBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof textSectionDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-12 md:scroll-mt-16">
      <Container>
        {content.divider ? <FadingDivider className="mb-12 md:mb-16" /> : null}
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <p className={paragraphClass[content.width]}>
          {content.inlineLink ? (
            <>
              <Marked mark={field("/body")}>{content.body}</Marked>
              <TextLink inline href={content.inlineLink.href} mark={field("/inlineLink/label")}>
                {content.inlineLink.label}
              </TextLink>
              <Marked mark={field("/afterLink")}>{content.afterLink}</Marked>
            </>
          ) : (
            <Marked mark={field("/body")}>
              <Text>{content.body}</Text>
            </Marked>
          )}
        </p>
        {content.more ? (
          <div className="mt-4">
            <TextLink href={content.more.href} mark={field("/more/label")}>{content.more.label}</TextLink>
          </div>
        ) : null}
        {content.cta ? (
          <div className="mt-8">
            <Button href={resolveHref(content.cta.href)} mark={field("/cta/label")}>{content.cta.label}</Button>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
