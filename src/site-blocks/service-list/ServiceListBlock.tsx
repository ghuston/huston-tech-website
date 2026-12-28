import { RichText } from "@/components/ui/RichText";
import { buttonsUnder } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { FadingDivider } from "@/components/hl/FadingDivider";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { serviceListDefinition } from "./definition";

export function ServiceListBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof serviceListDefinition.fields>>) {
  return (
    // scroll-mt: the renderer's padding is now above the section, so the old 48px margin plus that padding keeps the jump where it was.
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-24 md:scroll-mt-28">
      <Container>
        {content.divider ? <FadingDivider className="mb-12 md:mb-16" /> : null}
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <div className="mt-8">
          {content.items.map((item, index) => (
            <div key={item.title}>
              {index > 0 ? <FadingDivider className="my-12" /> : null}
              <div className="max-w-measure">
                <h3 className="font-ui text-head font-bold leading-tight tracking-head" {...field(`/items/${index}/title`)}>
                  {item.title}
                </h3>
                <RichText as="p" className="mt-3 text-control leading-list" mark={field(`/items/${index}/paragraph`)}>
                  {item.paragraph}
                </RichText>
              </div>
            </div>
          ))}
        </div>
        {buttonsUnder(
          <p className="mt-8 max-w-measure text-control leading-list" {...field("/closing")}>
            {content.closing}
          </p>,
          content.buttons,
        )}
      </Container>
    </section>
  );
}
