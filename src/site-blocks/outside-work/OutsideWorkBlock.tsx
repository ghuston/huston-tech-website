import { RichText } from "@/components/ui/RichText";
import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { FadingDivider } from "@/components/hl/FadingDivider";
import { Photo } from "@/components/hl/Photo";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { outsideWorkDefinition } from "./definition";

export function OutsideWorkBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof outsideWorkDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-12 md:scroll-mt-16">
      <Container>
        <FadingDivider className="mb-12 md:mb-16" />
        <div className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-start md:gap-16">
          <div>
            <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
              {content.heading}
            </h2>
            <RichText as="p" className="mt-5 max-w-measure text-body" mark={field("/body")}>
              {content.body}
            </RichText>
            {content.cta ? (
              <div className="mt-8">
                <ActionLink action={content.cta} fallback="button" mark={field("/cta/label")} />
              </div>
            ) : null}
          </div>
          <div className="grid grid-cols-5 items-start gap-3 md:gap-4">
            <Photo
              image={content.wideLarge}
              shape="3:2"
              sizes="(min-width: 1320px) 700px, (min-width: 768px) 55vw, 92vw"
              className="col-span-5 shadow-card"
              mark={field("/wideLarge")}
            />
            <Photo
              image={content.tallLarge}
              shape="4:5"
              sizes="(min-width: 1320px) 420px, (min-width: 768px) 33vw, 55vw"
              className="col-span-3 shadow-card"
              mark={field("/tallLarge")}
            />
            <div className="col-span-2 grid gap-3 md:gap-4">
              <Photo
                image={content.wideSmall}
                shape="3:2"
                sizes="(min-width: 1320px) 280px, (min-width: 768px) 22vw, 37vw"
                className="shadow-card"
                mark={field("/wideSmall")}
              />
              <Photo
                image={content.tallSmall}
                shape="4:5"
                sizes="(min-width: 1320px) 280px, (min-width: 768px) 22vw, 37vw"
                className="shadow-card"
                mark={field("/tallSmall")}
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
