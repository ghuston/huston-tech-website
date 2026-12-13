"use client";

import { useRef, useState } from "react";
import type { Caption } from "./films";

type ShowcaseFilmProps = {
  /** The film's accessible name. */
  label: string;
  /** The folder holding film.mp4, film.webm, poster.jpg and captions.vtt (public/showcase/<name>). */
  dir: string;
  width: number;
  height: number;
  /** What the picture before Play shows: the video's description for screen readers. */
  posterAlt: string;
  /** The captions with their times, for the large line under the frame. */
  cues: readonly Caption[];
};

/**
 * One film in its frame (the frame is part of the picture the recorder made). Nothing of the film loads until Play is pressed
 * (`preload="none"`, the captions track is added by the first play), it never starts by itself and never loops. The caption line
 * under the frame follows the film (aria-hidden: the same words are the film's captions track and the text version beside it).
 */
export function ShowcaseFilm({ label, dir, width, height, posterAlt, cues }: ShowcaseFilmProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [now, setNow] = useState(0);
  const describedBy = `${dir.replace(/[^a-z]/g, "")}-poster`;

  const follow = () => {
    const time = video.current?.currentTime ?? 0;
    const at = cues.findIndex((cue) => time >= cue.start && time < cue.end);
    if (at >= 0) setNow(at);
    else if (cues.length > 0 && time >= cues[cues.length - 1]!.end) setNow(cues.length - 1);
  };

  return (
    <div>
      <video
        ref={video}
        aria-label={label}
        aria-describedby={describedBy}
        className="block h-auto w-full rounded-card bg-tint"
        width={width}
        height={height}
        poster={`${dir}/poster.jpg`}
        controls
        playsInline
        preload="none"
        onPlay={() => setStarted(true)}
        onTimeUpdate={follow}
        onSeeked={follow}
      >
        <source src={`${dir}/film.webm`} type="video/webm" />
        <source src={`${dir}/film.mp4`} type="video/mp4" />
        {started ? <track kind="captions" srcLang="en" label="English" src={`${dir}/captions.vtt`} default onLoad={(event) => { event.currentTarget.track.mode = "hidden"; }} /> : null}
      </video>
      <span id={describedBy} className="sr-only">
        {posterAlt}
      </span>
      <p aria-hidden="true" className="mt-4 min-h-16 font-ui text-lede font-medium leading-snug">
        {cues[now]?.text ?? ""}
      </p>
    </div>
  );
}
