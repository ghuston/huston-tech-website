import { getImageProps } from "next/image";
import { ActionLink } from "@/components/hl/ActionLink";
import { ButtonRow } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { FilmPlayer } from "@/components/hl/on-demand";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { FILM, WIDE, filmText } from "./film";
import { EditExample } from "./EditExample";
import type { tryShowcaseDefinition } from "./definition";

/**
 * The picture before the film, in the cut the screen gets. The player's box has the film's shape, so nothing moves when the film takes its
 * place. Without JavaScript the browser's own player lies over it, and the film is asked for when it is played.
 */
function Poster({ alt, label }: { alt: string; label: string }) {
  const common = { alt, loading: "lazy", unoptimized: true } as const;
  const { props: wide } = getImageProps({ ...common, ...FILM.wide.poster });
  const { props: tall } = getImageProps({ ...common, ...FILM.tall.poster });
  return (
    <>
      <picture>
        <source media={WIDE} srcSet={wide.src} width={wide.width} height={wide.height} />
        <img {...tall} alt={alt} className="absolute inset-0 size-full object-cover" />
      </picture>
      <noscript>
        {(["tall", "wide"] as const).map((cut) => (
          <video key={cut} aria-label={label} controls playsInline preload="none" poster={FILM[cut].poster.src} className={`absolute inset-0 z-10 size-full bg-tint object-contain ${cut === "wide" ? "max-md:hidden" : "md:hidden"}`}>
            <source src={FILM[cut].mp4} type="video/mp4" />
          </video>
        ))}
      </noscript>
    </>
  );
}

/**
 * The film of the editor (made by `npm run film`, files in public/showcase/film) in one player, the button to try it right under it, a text
 * version of what it shows, a line and the steps to try, each a link into the demo. The steps are links only in a build
 * that carries try-it mode; otherwise they are plain words. An optional before-and-after picture (EditExample) opens the section
 * on a phone (it follows the heading) and, from 768px, sits beside the line and the steps under the film.
 */
export function TryShowcaseBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof tryShowcaseDefinition.fields>>) {
  const tryId = `${headingId}-steps`;
  const { example, buttons = [] } = content;
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-12 md:scroll-mt-18">
      <Container className={example ? "hl-try-ex" : undefined}>
        <h2 id={headingId} {...field("/heading")} className="hl-try-head font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        {example ? <EditExample example={example} className="hl-try-pic mt-8 w-full max-w-92" /> : null}
        <div className="hl-try-film mt-8">
          <FilmPlayer label={content.filmLabel} words={{ play: content.playLabel, pause: content.pauseLabel, again: content.againLabel, sound: content.soundLabel }} poster={<Poster alt={content.posterAlt} label={content.filmLabel} />} />
          {buttons.length > 0 ? <ButtonRow buttons={buttons} className="mt-6" /> : null}
          <details className="mt-3 text-control">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-ui font-medium text-green">{content.readLabel}</summary>
            <ol className="mt-1 max-w-measure list-decimal space-y-2 pl-6">
              {filmText.map(({ words, shows }, index) => (
                <li key={index}>
                  <strong className="font-semibold">{words}</strong> {shows}
                </li>
              ))}
            </ol>
          </details>
        </div>
        <div className={example ? "hl-try-text lg:*:first:mt-0" : undefined}>
          <p className="mt-8 max-w-measure text-body" {...field("/line")}>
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
        </div>
      </Container>
    </section>
  );
}
