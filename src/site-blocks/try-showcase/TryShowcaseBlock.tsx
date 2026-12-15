import Image from "next/image";
import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { VIDEO_FILES, videoBeats } from "./videos";
import { ShowcaseVideo } from "./ShowcaseVideo";
import type { tryShowcaseDefinition } from "./definition";

/** The same look as the phone screens on Work: a swipe row on phones (the next slide peeks), side by side from 768px at one shared height. */
const ROW = "-mx-5 snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5 pb-8 -mb-6 md:mx-0 md:px-0";
const CARD = "rounded-panel border border-ink/10 bg-white p-1.5 shadow-card";
const SLIDE = {
  phone: "w-60 md:w-auto",
  computer: "w-84 md:w-auto",
} as const;
const HEIGHT = "md:h-68 lg:h-88 xl:h-120";
const STILL_HEIGHT = "h-72 md:h-80";

/**
 * The two videos of the try-it demo (made by `npm run showcase:record`, files in public/showcase/phone and public/showcase/computer)
 * in one sliding row, a text version of their words, a line and the steps to try, each a link into the demo. A video starts only when
 * the visitor presses Play. With reduced motion no video is shown: each one's still pictures are. The steps are links only in a build
 * that carries try-it mode; otherwise they are plain words.
 */
export function TryShowcaseBlock({ content, anchor, headingId }: BlockProps<ContentOf<typeof tryShowcaseDefinition.fields>>) {
  const tryId = `${headingId}-steps`;
  const videos = content.videos.map((video) => ({ ...video, files: VIDEO_FILES[video.which], dir: `/showcase/${video.which}`, beats: videoBeats(video.which) }));
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-12 md:scroll-mt-18">
      <Container>
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <div role="region" aria-label={content.rowLabel} tabIndex={0} className={`mt-8 motion-reduce:hidden ${ROW}`}>
          <ul className="flex w-max gap-3.5 md:gap-4">
            {videos.map((video, index) => (
              <li key={index} className={`flex-none snap-start ${SLIDE[video.which]} ${HEIGHT}`}>
                <div className={`${CARD} md:h-full md:w-fit`}>
                  <ShowcaseVideo label={video.videoLabel} dir={video.dir} width={video.files.width} height={video.files.height} posterAlt={video.posterAlt} id={`${headingId}-${video.which}-poster`} />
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
                      alt={`${video.videoLabel}, beat ${beat.beat} of ${video.beats.length}: ${beat.lines.join(" ")}`}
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
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {videos[0]!.beats.flatMap((beat, index) => {
              const others = videos.slice(1).map((video) => video.beats[index]!.lines.join(" "));
              const lines = [beat.lines.join(" "), ...others.filter((text) => text !== beat.lines.join(" "))];
              return lines.map((text) => <li key={`${beat.beat}-${text}`}>{text}</li>);
            })}
          </ol>
        </details>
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
      </Container>
    </section>
  );
}
