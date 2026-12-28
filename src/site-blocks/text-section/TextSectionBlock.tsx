import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { FadingDivider } from "@/components/hl/FadingDivider";
import { TextLink } from "@/components/hl/TextLink";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import { Text } from "@/components/ui/Text";
import { fw } from "@/lib/framework";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { textSectionDefinition } from "./definition";

const paragraphClass = { intro: "mt-5 max-w-intro text-body", measure: "mt-5 max-w-measure text-body" } as const;

export function TextSectionBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof textSectionDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-12 md:scroll-mt-16">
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
              <Text>{fw(content.body)}</Text>
            </Marked>
          )}
        </p>
        {content.more ? (
          <div className="mt-4">
            <ActionLink action={content.more} fallback="link" mark={field("/more/label")} />
          </div>
        ) : null}
        {content.cta ? (
          <div className="mt-8">
            <ActionLink action={content.cta} fallback="button" mark={field("/cta/label")} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}
