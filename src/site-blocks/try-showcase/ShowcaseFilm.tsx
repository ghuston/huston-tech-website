"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type ShowcaseFilmProps = {
  label: string;
  poster: { src: string; alt: string };
  /** Video files, best first; each is `{ src, type }`. */
  sources: readonly { src: string; type: string }[];
  playLabel: string;
  pauseLabel: string;
};

const SIZE = { width: 390, height: 844 };

/**
 * The film in a phone frame. Until it is near the screen only the picture is on the page; then a muted `<video>` with
 * `preload="none"` takes its place (no video bytes load until Play is pressed). It never starts by itself and never loops.
 * With reduced motion it is not mounted at all (the block shows still pictures instead).
 */
export function ShowcaseFilm({ label, poster, sources, playLabel, pauseLabel }: ShowcaseFilmProps) {
  const holder = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const node = holder.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const film = video.current;
    if (!film) return;
    if (film.paused || film.ended) film.play().catch(() => setPlaying(false));
    else film.pause();
  };

  return (
    <div ref={holder} className="motion-reduce:hidden">
      <div className="mx-auto w-55 rounded-panel bg-ink p-1.5 md:w-60">
        {near ? (
          <video
            ref={video}
            aria-label={label}
            className="block h-auto w-full rounded-card bg-tint"
            width={SIZE.width}
            height={SIZE.height}
            poster={poster.src}
            preload="none"
            muted
            playsInline
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          >
            {sources.map((source) => (
              <source key={source.src} src={source.src} type={source.type} />
            ))}
          </video>
        ) : (
          <Image src={poster.src} alt={poster.alt} width={SIZE.width} height={SIZE.height} loading="lazy" unoptimized className="block h-auto w-full rounded-card bg-tint" />
        )}
      </div>
      {near ? (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex min-h-11 min-w-11 items-center rounded-btn border border-ink/25 px-5 font-ui text-btn font-medium text-ink"
          >
            {playing ? pauseLabel : playLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
