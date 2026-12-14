import { Button } from "@/components/hl/Button";
import { Card } from "@/components/hl/Card";
import { Container } from "@/components/hl/Container";
import { TextLink } from "@/components/hl/TextLink";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { demosIndexDefinition } from "./definition";

/** The index of the sample sites (docs/demos.md): one card each, with a link to the site and one that opens it ready to edit (`?try-it`). */
export function DemosIndexBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof demosIndexDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-24 md:scroll-mt-28">
      <Container>
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {content.items.map((item, index) => (
            <li key={item.name} className="flex">
              <Card as="div" className="flex w-full flex-col p-6 md:p-8">
                <h3 className="font-ui text-card-title font-bold" {...field(`/items/${index}/name`)}>
                  {item.name}
                </h3>
                <p className="mt-1 text-small text-ink-2" {...field(`/items/${index}/trade`)}>
                  {item.trade}
                </p>
                <p className="mt-4 text-control leading-list" {...field(`/items/${index}/blurb`)}>
                  {item.blurb}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                  <Button href={item.see.href} mark={field(`/items/${index}/see/label`)}>
                    {item.see.label}
                  </Button>
                  <TextLink href={item.edit.href} mark={field(`/items/${index}/edit/label`)}>
                    {item.edit.label}
                  </TextLink>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
