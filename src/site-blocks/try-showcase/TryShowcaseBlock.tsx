import Image from "next/image";
import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { FILM_FILES, filmCaptions } from "./films";
import { ShowcaseFilm } from "./ShowcaseFilm";
import type { tryShowcaseDefinition } from "./definition";

/** The phone film is the narrow column and the computer film the wide one, whichever comes first. */
const COLUMNS = { phone: "max-w-sm lg:col-span-2", computer: "lg:col-span-3" } as const;

/**
 * Two short silent films of the try-it demo (made by `npm run showcase:record`, files in public/showcase/phone and
 * public/showcase/computer), a line under them and the steps to try, each a link into the demo. The films start only when the
 * visitor presses Play. With reduced motion no film is shown: each one's still pictures are, with their captions. The steps are
 * links only in a build that carries try-it mode; otherwise they are plain words.
 */
export function TryShowcaseBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof tryShowcaseDefinition.fields>>) {
  const tryId = `${headingId}-steps`;
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-12 md:scroll-mt-18">
      <Container>
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-5 lg:gap-12">
          {content.films.map((film, index) => {
            const files = FILM_FILES[film.which];
            const dir = `/showcase/${film.which}`;
            const cues = filmCaptions(film.which);
            return (
              <div key={index} className={COLUMNS[film.which]}>
                <h3 className="font-ui text-head font-bold leading-tight tracking-head" {...field(`/films/${index}/label`)}>
                  {film.label}
                </h3>
                <div className="mt-4 motion-reduce:hidden">
                  <ShowcaseFilm label={film.filmLabel} dir={dir} width={files.width} height={files.height} posterAlt={film.posterAlt} cues={cues} />
                  {cues.length > 0 ? (
                    <details className="mt-2 text-control">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center font-ui font-medium text-green">
                        {content.readLabel}
                        <span className="sr-only"> ({film.label})</span>
                      </summary>
                      <ol className="mt-2 list-decimal space-y-1 pl-5">
                        {cues.map((cue) => (
                          <li key={cue.step}>{cue.text}</li>
                        ))}
                      </ol>
                    </details>
                  ) : null}
                </div>
                <ol className="mt-4 hidden gap-6 motion-reduce:grid motion-reduce:sm:grid-cols-2">
                  {cues.map((cue) => (
                    <li key={cue.step}>
                      <figure>
                        <Image
                          src={`${dir}/step-${cue.step}.webp`}
                          alt={`${film.filmLabel}, step ${cue.step} of ${cues.length}: ${cue.text}`}
                          width={files.width}
                          height={files.height}
                          unoptimized
                          loading="lazy"
                          sizes="(min-width: 640px) 50vw, 100vw"
                          className="block h-auto w-full rounded-card"
                        />
                        <figcaption className="mt-2 font-ui text-lede font-medium leading-snug">{cue.text}</figcaption>
                      </figure>
                    </li>
                  ))}
                </ol>
                {film.note ? (
                  <p className="mt-3 max-w-intro text-body" {...field(`/films/${index}/note`)}>
                    {film.note}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
        <p className="mt-10 max-w-measure text-body" {...field("/line")}>
          {content.line}
        </p>
        <p id={tryId} className="mt-8 font-ui text-head font-bold leading-tight tracking-head" {...field("/tryHeading")}>
          {content.tryHeading}
        </p>
        <ol aria-labelledby={tryId} className="mt-3 max-w-measure list-decimal space-y-1 pl-6 text-body">
          {content.steps.map((step, index) => (
            <li key={index}>
              {TRY_IT ? (
                <ActionLink action={step.link} fallback="link" mark={field(`/steps/${index}/link/label`)} />
              ) : (
                <span {...field(`/steps/${index}/link/label`)}>{step.link.label}</span>
              )}
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
