import Image from "next/image";
import type { FieldMark } from "@/edit-mode/markers";
import { photoFile } from "@/lib/photo-files";
import { Text } from "@/components/ui/Text";
import { Marked } from "@/edit-mode/Marked";
import { getTestimonialById } from "@/site-blocks/testimonials";
import { fw } from "@/lib/framework";
import type { FrameworkStepKey } from "@/content/site";
import { fieldAt } from "./fieldAt";
import { Card } from "./Card";
import { CaseStudyPhases } from "./CaseStudyPhases";
import { DotList } from "./DotList";
import { Tag } from "./Tag";
import { TestimonialRow } from "./TestimonialRow";

/** A blurred screenshot, or a placeholder string until Grant supplies one. Alt text describes the view, never numbers or names. */
export type ScreenshotImage = { src: string; alt: string };
export type ScreenshotSlot = string | ScreenshotImage;

export type CaseStudyContent = {
  id: "hideout-fitness" | "irvine-family-counseling";
  heading: string;
  client: string;
  meta: { text: string }[];
  testimonialId: string;
  quoteHeading: string;
  screenshots: { image: ScreenshotSlot }[];
  phases: Record<FrameworkStepKey, string>;
  challenge: string;
  builtHeading: string;
  built: { text: string }[];
  resultsLabel: string;
  results: { text: string }[];
};

/** A screenshot on a plain white frame (§7.30): radius 14, card shadow, no tilt. Holds the placeholder until Grant supplies a blurred image. */
function ScreenshotFrame({ shot, mark }: { shot: ScreenshotSlot; mark?: FieldMark }) {
  if (typeof shot === "string") {
    return (
      <Card as="figure" className="grid aspect-shot max-w-figure place-items-center p-8 text-center">
        <p className="max-w-hint text-small text-ink-2">
          <Text>{shot}</Text>
        </p>
      </Card>
    );
  }
  const { width, height } = photoFile(shot.src);
  return (
    <Card as="figure" className="max-w-figure overflow-hidden p-0" mark={mark}>
      <Image
        src={shot.src}
        alt={shot.alt}
        width={width}
        height={height}
        unoptimized
        loading="lazy"
        sizes="(min-width: 900px) 900px, 100vw"
        className="block h-auto w-full"
      />
    </Card>
  );
}

/**
 * A systems case study (docs/STYLE-GUIDE.md §7.30): H3 title, meta tags, screenshots, the Scoped / Shaped / Shipped
 * strip, single-voice H4 sections, the quote and the results as a dotted list. The `id` is the anchor Home links to.
 */
/** `phasesHeading` is the heading over the Scoped / Shaped / Shipped strip, with fw() tokens. */
/** `pointer` is where `study` sits in the block (for example "/studies/0"), `phasesPointer` where `phasesHeading` does; with them, the words are marked for Edit mode. */
export function SystemsCaseStudy({ study, phasesHeading, pointer, phasesPointer }: { study: CaseStudyContent; phasesHeading: string; pointer?: string; phasesPointer?: string }) {
  const titleId = `${study.id}-title`;
  const testimonial = getTestimonialById(study.testimonialId);
  const firstShot = study.screenshots[0]?.image;
  const secondShot = study.screenshots[1]?.image;
  const mk = (path: string) => fieldAt(pointer, path);
  const h4 = "font-ui text-title-sm font-semibold leading-tight tracking-item";

  return (
    <article id={study.id} aria-labelledby={titleId} className="scroll-mt-12">
      <h3 id={titleId} className="max-w-statement font-ui text-head font-bold leading-head tracking-head md:text-head-lg" {...mk("/heading")}>
        {study.heading}
      </h3>
      <p className="mt-4 font-ui text-copy font-semibold" {...mk("/client")}>
        {study.client}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {study.meta.map((item, index) => (
          <li key={index}>
            <Tag>
              <Marked mark={mk(`/meta/${index}/text`)}>{item.text}</Marked>
            </Tag>
          </li>
        ))}
      </ul>

      {firstShot ? (
        <div className="mt-8">
          <ScreenshotFrame shot={firstShot} mark={fieldAt(pointer, "/screenshots/0/image")} />
        </div>
      ) : null}

      <div className="mt-12">
        <CaseStudyPhases label={fw(phasesHeading)} phases={study.phases} pointer={pointer === undefined || phasesPointer === undefined ? undefined : { label: phasesPointer, phases: `${pointer}/phases` }} />
      </div>

      <div className="mt-12 max-w-measure">
        <h4 className={h4}>The challenge</h4>
        <p className="mt-3 text-body" {...mk("/challenge")}>
          <Text>{study.challenge}</Text>
        </p>
      </div>

      <div className="mt-10 max-w-measure">
        <h4 className={h4} {...mk("/builtHeading")}>
          {study.builtHeading}
        </h4>
        <DotList items={study.built.map((item) => item.text)} pointer={pointer === undefined ? undefined : `${pointer}/built`} itemField="/text" className="mt-4" />
      </div>

      {testimonial ? (
        <div className="mt-10">
          <h4 className={h4} {...mk("/quoteHeading")}>
            {study.quoteHeading}
          </h4>
          <div className="mt-5">
            <TestimonialRow testimonials={[testimonial]} quote="long" />
          </div>
        </div>
      ) : null}

      {secondShot ? (
        <div className="mt-10">
          <ScreenshotFrame shot={secondShot} mark={fieldAt(pointer, "/screenshots/1/image")} />
        </div>
      ) : null}

      <div className="mt-10 max-w-measure">
        <h4 className={h4} {...mk("/resultsLabel")}>
          {study.resultsLabel}
        </h4>
        <DotList items={study.results.map((item) => item.text)} pointer={pointer === undefined ? undefined : `${pointer}/results`} itemField="/text" className="mt-4" />
      </div>
    </article>
  );
}
