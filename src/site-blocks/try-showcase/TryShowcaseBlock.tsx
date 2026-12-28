import { buttonsUnder } from "@/components/hl/ButtonRow";
import Image from "next/image";
import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { VIDEO_FILES, fill, videoBeats } from "./videos";
import { EditExample } from "./EditExample";
import { ShowcaseVideo } from "./ShowcaseVideo";
import type { tryShowcaseDefinition } from "./definition";

/** The same look as the phone screens on Work: a swipe row on phones (the next slide peeks), side by side from 768px at one shared height. */
const ROW = "-mx-5 snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5 pb-14 -mb-12 md:-mx-6 md:px-6 md:scroll-px-6";
const CARD = "rounded-panel border border-ink/10 bg-white p-1.5 shadow-card";
const SLIDE = {
  phone: "w-60 md:w-auto",
  computer: "w-84 md:w-auto",
} as const;
const HEIGHT = "md:h-68 lg:h-88 xl:h-120";
const STILL_HEIGHT = "h-72 md:h-80";

/** One beat's words as text: its cards, then what it types in (the typed line is the site's own words, `typedLabel` the words around it). */
function beatWords(beat: { lines: string[]; typed?: string }, typedLabel: string): string {
  return [...beat.lines, ...(beat.typed ? [fill(typedLabel, { typed: beat.typed })] : [])].join(" ");
}

/**
 * The two videos of the try-it demo (made by `npm run showcase:record`, files in public/showcase/phone and public/showcase/computer)
 * in one sliding row, a text version of their words, a line and the steps to try, each a link into the demo. A video starts only when
 * the visitor presses Play. With reduced motion no video is shown: each one's still pictures are. The steps are links only in a build
 * that carries try-it mode; otherwise they are plain words. An optional before-and-after picture (EditExample) opens the section
 * on a phone (it follows the heading) and, from 1024px, sits beside the line and the steps under the videos.
 */
export function TryShowcaseBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof tryShowcaseDefinition.fields>>) {
  const tryId = `${headingId}-steps`;
  const example = content.example;
  const videos = content.videos.map((video) => ({ ...video, files: VIDEO_FILES[video.which], dir: `/showcase/${video.which}`, beats: videoBeats(video.which) }));
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-12 md:scroll-mt-18">
      <Container className={example ? "hl-try-ex" : undefined}>
        <h2 id={headingId} {...field("/heading")} className="hl-try-head font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        {example ? <EditExample example={example} className="hl-try-pic mt-8 w-full max-w-92" /> : null}
        <div className="hl-try-vids">
          <div role="region" aria-label={content.rowLabel} tabIndex={0} className={`mt-8 motion-reduce:hidden ${ROW}`}>
            <ul className="flex w-max gap-3.5 md:gap-4">
              {videos.map((video, index) => (
                <li key={index} className={`flex-none snap-start ${SLIDE[video.which]} ${HEIGHT}`}>
                  <div className={`${CARD} md:h-full md:w-fit`}>
                    <ShowcaseVideo label={video.videoLabel} dir={video.dir} width={video.files.width} height={video.files.height} posterAlt={video.posterAlt} id={`${headingId}-${video.which}-poster`} wordsId={`${headingId}-${video.which}-words`} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div role="region" aria-label={content.rowLabel} tabIndex={0} className={`mt-8 hidden motion-reduce:block ${ROW}`}>
            <ul className="flex w-max gap-3.5 md:gap-4">
              {videos.flatMap((video) =>
                video.beats.map((beat) => (
                  <li key={`${video.which}-${beat.beat}`} className={`flex-none snap-start ${STILL_HEIGHT}`}>
                    <div className={`${CARD} h-full w-fit`}>
                      <Image
                        src={`${video.dir}/beat-${beat.beat}.webp`}
                        alt={fill(content.stillAlt, { video: video.videoLabel, n: beat.beat, total: video.beats.length, words: beatWords(beat, content.typedLabel) })}
                        width={video.files.width}
                        height={video.files.height}
                        unoptimized
                        loading="lazy"
                        sizes="(min-width: 768px) 320px, 60vw"
                        className="block h-full w-auto rounded-card"
                      />
                    </div>
                  </li>
                )),
              )}
            </ul>
          </div>
          <details className="mt-3 text-control">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-ui font-medium text-green">{content.readLabel}</summary>
            {videos.map((video) => (
              <div key={video.which} className="mt-3">
                <p className="font-ui font-medium">{video.videoLabel}</p>
                <ol id={`${headingId}-${video.which}-words`} className="mt-1 list-decimal space-y-1 pl-5">
                  {video.beats.map((beat) => (
                    <li key={beat.beat}>{beatWords(beat, content.typedLabel)}</li>
                  ))}
                </ol>
              </div>
            ))}
          </details>
        </div>
        <div className={example ? "hl-try-text lg:*:first:mt-0" : undefined}>
          <p className="mt-8 max-w-measure text-body" {...field("/line")}>
            {content.line}
          </p>
          <p id={tryId} className="mt-8 font-ui text-head font-bold leading-tight tracking-head" {...field("/tryHeading")}>
            {content.tryHeading}
          </p>
          {buttonsUnder(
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
            </ol>,
            content.buttons,
          )}
        </div>
      </Container>
    </section>
  );
}
