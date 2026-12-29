import { buttonsUnder } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { DotList } from "@/components/hl/DotList";
import { FadingDivider } from "@/components/hl/FadingDivider";
import { TestimonialRow } from "@/components/hl/TestimonialRow";
import { field } from "@/edit-mode/markers";
import { getTestimonials } from "@/site-blocks/testimonials";
import { fw } from "@/lib/framework";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { serviceGroupsDefinition } from "./definition";

export function ServiceGroupsBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof serviceGroupsDefinition.fields>>) {
  const [quote] = content.quote ? getTestimonials(content.quote) : [];
  return (
    <section id={anchor} aria-labelledby={labelId}>
      <Container>
        {content.divider ? <FadingDivider className="mb-12 md:mb-16" /> : null}
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <div className="hl-three mt-8 grid gap-12 md:grid-cols-3 md:gap-10 lg:gap-16">
          {content.groups.map((group, index) => (
            <div key={index}>
              <h3 className="font-ui text-head font-bold leading-tight tracking-head" {...field(`/groups/${index}/label`)}>
                {fw(group.label)}
              </h3>
              <DotList items={group.items.map((item) => item.text)} pointer={`/groups/${index}/items`} itemField="/text" className="mt-5" />
            </div>
          ))}
        </div>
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
