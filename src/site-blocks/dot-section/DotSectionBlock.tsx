import { buttonsUnder } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { DotList } from "@/components/hl/DotList";
import { FadingDivider } from "@/components/hl/FadingDivider";
import { PhotoSlot } from "@/components/hl/PhotoSlot";
import { TestimonialRow } from "@/components/hl/TestimonialRow";
import { Text } from "@/components/ui/Text";
import { field } from "@/edit-mode/markers";
import { getTestimonials } from "@/site-blocks/testimonials";
import { fw } from "@/lib/framework";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { dotSectionDefinition } from "./definition";

export function DotSectionBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof dotSectionDefinition.fields>>) {
  const [quote] = content.quote ? getTestimonials(content.quote) : [];
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-24 md:scroll-mt-28">
      <Container>
        {content.divider ? <FadingDivider className="mb-12 md:mb-16" /> : null}
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        {content.intro ? (
          <p className="mt-5 max-w-measure text-body" {...field("/intro")}>
            <Text>{fw(content.intro)}</Text>
          </p>
        ) : null}
        {content.photoSlot ? (
          <div className="mt-5 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:items-center md:gap-12 lg:gap-20">
            <DotList items={content.items.map((item) => item.text)} pointer="/items" itemField="/text" className="max-w-measure max-md:order-2" />
            <div className="max-md:order-1 md:justify-self-end md:w-full">
              <PhotoSlot slot={content.photoSlot} sizes="(min-width: 1360px) 416px, (min-width: 768px) 38vw, calc(100vw - 40px)" />
            </div>
          </div>
        ) : (
          <DotList items={content.items.map((item) => item.text)} pointer="/items" itemField="/text" className="mt-5 max-w-measure" />
        )}
        {buttonsUnder(
          quote ? (
            <div className="mt-12">
              <TestimonialRow testimonials={[quote]} />
            </div>
          ) : null,
          content.buttons,
        )}
      </Container>
    </section>
  );
}
