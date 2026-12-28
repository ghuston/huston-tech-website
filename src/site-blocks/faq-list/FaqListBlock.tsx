import { buttonsUnder } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { FadingDivider } from "@/components/hl/FadingDivider";
import { Faq } from "@/components/hl/Faq";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { faqListDefinition } from "./definition";

export function FaqListBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof faqListDefinition.fields>>) {
  return (
    // scroll-mt: the renderer's padding is now above the section, so the old 48px margin plus that padding keeps the jump where it was.
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-24 md:scroll-mt-28">
      <Container>
        {content.divider ? <FadingDivider className="mb-12 md:mb-16" /> : null}
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        {buttonsUnder(
          <div className="mt-8 max-w-wide">
            <Faq items={content.items} pointer="/items" />
          </div>,
          content.buttons,
        )}
      </Container>
    </section>
  );
}
