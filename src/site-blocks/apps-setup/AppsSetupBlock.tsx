import { Container } from "@/components/hl/Container";
import { FadingDivider } from "@/components/hl/FadingDivider";
import { Text } from "@/components/ui/Text";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { appsSetupDefinition } from "./definition";

export function AppsSetupBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof appsSetupDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-12 md:scroll-mt-16">
      <Container className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <div>
          <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
            {content.heading}
          </h2>
          <p className="mt-5 max-w-intro text-body" {...field("/intro")}>
            <Text>{content.intro}</Text>
          </p>
        </div>
        <div>
          {content.items.map((item, index) => (
            <div key={item.title}>
              {index > 0 ? <FadingDivider className="my-8" /> : null}
              <h3 className="font-ui text-head font-bold leading-tight tracking-head" {...field(`/items/${index}/title`)}>
                {item.title}
              </h3>
              <p className="mt-3 max-w-measure text-control leading-list" {...field(`/items/${index}/body`)}>
                <Text>{item.body}</Text>
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
