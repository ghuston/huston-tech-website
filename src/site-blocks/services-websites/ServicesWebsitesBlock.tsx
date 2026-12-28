import { ActionLink } from "@/components/hl/ActionLink";
import { Button } from "@/components/hl/Button";
import { Container } from "@/components/hl/Container";
import { DotList } from "@/components/hl/DotList";
import { ArtAside, SiteFramesArt } from "@/components/illustrations/BrandArt";
import { Text } from "@/components/ui/Text";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { servicesWebsitesDefinition } from "./definition";

export function ServicesWebsitesBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof servicesWebsitesDefinition.fields>>) {
  return (
    // scroll-mt: the renderer's padding is now above the section, so the old 48px margin plus that padding keeps the jump where it was.
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-24 md:scroll-mt-28">
      <Container>
        <ArtAside art={<SiteFramesArt draw />}>
          <h2 id={headingId} className="font-ui text-h2 font-bold" {...field("/heading")}>
            <Text>{content.heading}</Text>
          </h2>
          <div className="mt-5 max-w-intro space-y-4 text-body">
            {content.paragraphs.map((paragraph, index) => (
              <p key={index} {...field(`/paragraphs/${index}/text`)}>{paragraph.text}</p>
            ))}
          </div>
        </ArtAside>
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-12 lg:gap-20">
          <div>
            <h3 className="font-ui text-head font-bold leading-tight tracking-head" {...field("/includesHeading")}>
              <Text>{content.includesHeading}</Text>
            </h3>
            <DotList items={content.includes.map((item) => item.text)} pointer="/includes" itemField="/text" className="mt-5 max-w-measure" />
          </div>
          <div className="max-w-measure md:pt-1">
            <div className="space-y-4 text-control leading-list">
              {content.details.map((detail, index) => (
                <p key={index} {...field(`/details/${index}/text`)}>
                  <Text>{detail.text}</Text>
                </p>
              ))}
            </div>
            <div className="mt-8">
              <Button href={content.cta.href} mark={field("/cta/label")}>{content.cta.label}</Button>
            </div>
            {content.samples ? (
              <p className="mt-5">
                <ActionLink action={content.samples} fallback="link" mark={field("/samples/label")} />
              </p>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
