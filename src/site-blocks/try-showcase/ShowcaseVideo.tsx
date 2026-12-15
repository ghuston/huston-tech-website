type ShowcaseVideoProps = {
  /** The video's accessible name. */
  label: string;
  /** The folder holding video.webm, video.mp4 and poster.jpg (public/showcase/<name>). */
  dir: string;
  width: number;
  height: number;
  /** What the picture before Play shows: the video's description for screen readers. */
  posterAlt: string;
  /** A unique id for the description element. */
  id: string;
  /** The id of the list holding this video's words as text. */
  wordsId: string;
};

/**
 * One video, its words burned into the picture. Nothing of it loads until Play is pressed (`preload="none"`), it never starts by
 * itself, never loops and has no captions track (the words are in the picture, and the text version sits under the row).
 */
export function ShowcaseVideo({ label, dir, width, height, posterAlt, id, wordsId }: ShowcaseVideoProps) {
  return (
    <>
      <video
        aria-label={label}
        aria-describedby={`${id} ${wordsId}`}
        className={`block h-auto w-full rounded-card bg-tint md:h-full md:w-auto ${width > height ? "aspect-16/9" : "aspect-9/16"}`}
        width={width}
        height={height}
        poster={`${dir}/poster.jpg`}
        controls
        playsInline
        preload="none"
      >
        <source src={`${dir}/video.webm`} type="video/webm" />
        <source src={`${dir}/video.mp4`} type="video/mp4" />
      </video>
      <span id={id} className="sr-only">
        {posterAlt}
      </span>
    </>
  );
}
