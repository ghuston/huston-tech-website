import { Container } from "@/components/hl/Container";
import { Picture } from "@/components/hl/Picture";
import { TextLink } from "@/components/hl/TextLink";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { ShowcaseFilm } from "./ShowcaseFilm";
import type { tryShowcaseDefinition } from "./definition";

const POSTER = "/showcase/poster.jpg";
const SOURCES = [
  { src: "/showcase/showcase.webm", type: "video/webm" },
  { src: "/showcase/showcase.mp4", type: "video/mp4" },
] as const;
const STILLS = ["/showcase/step-1.webp", "/showcase/step-2.webp", "/showcase/step-3.webp", "/showcase/step-4.webp"] as const;

/**
 * A short silent film of the try-it demo (made by `npm run showcase:record`, files in public/showcase/). The steps are a
 * plain numbered list for everyone. With reduced motion the film is not mounted and the four still pictures show instead.
 * The link shows only in a build that carries try-it mode.
 */
export function TryShowcaseBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof tryShowcaseDefinition.fields>>) {
  const link = TRY_IT ? content.tryLink : undefined;
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-12 md:scroll-mt-18">
      <Container className="grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
        <div>
          <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
            {content.heading}
          </h2>
          <p className="mt-3 max-w-intro text-body" {...field("/line")}>
            {content.line}
          </p>
          <ol aria-label={content.stepsLabel} className="mt-5 max-w-intro list-decimal space-y-2 pl-5 text-body">
            {content.steps.map((step, index) => (
              <li key={index} {...field(`/steps/${index}/text`)}>
                {step.text}
              </li>
            ))}
          </ol>
          {link ? (
            <div className="mt-4">
              <TextLink href={link.href} mark={field("/tryLink/label")}>
                {link.label}
              </TextLink>
            </div>
          ) : null}
        </div>
        <div>
          <ShowcaseFilm label={content.filmLabel} poster={{ src: POSTER, alt: content.posterAlt }} sources={SOURCES} playLabel={content.playLabel} pauseLabel={content.pauseLabel} />
          <ul className="hidden grid-cols-2 gap-3 motion-reduce:grid lg:grid-cols-4">
            {content.steps.map((step, index) => (
              <li key={index} className="rounded-card bg-ink p-1">
                <Picture src={STILLS[index] ?? STILLS[0]} alt={step.alt} className="block h-auto w-full rounded-card" />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
