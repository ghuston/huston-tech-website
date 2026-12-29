"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { FILM, WIDE, type Cut } from "./film";

type FilmPlayerProps = {
  /** The film's accessible name. */
  label: string;
  words: { play: string; pause: string; again: string; sound: string };
  /** The picture before the film, drawn on the server. */
  poster: ReactNode;
};

type State = "waiting" | "playing" | "paused" | "ended";

const PILL = "inline-flex min-h-11 items-center gap-2 rounded-pill border border-ink px-4 font-ui text-control font-semibold shadow-chip";

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 flex-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}
const PLAY = "M8 5v14l11-7z";
const PAUSE = "M9 5v14M15 5v14";
const AGAIN = "M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5";
const LOUD = "M4 10v4h3l5 4V6l-5 4zM15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10";
const SILENT = "M4 10v4h3l5 4V6l-5 4zM16 10l4 4M20 10l-4 4";

/** The visitor asked for less motion or less data: the film then waits for Play. */
const wantsStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(prefers-reduced-data: reduce)").matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** A browser may refuse to start a film by itself (a phone saving power does): the poster and Play then stay. */
const start = (film: HTMLVideoElement) => void film.play().catch(() => undefined);
/**
 * From the beginning, by loading it again: a browser drops what it has played, and going back to it needs a host that serves parts of a
 * file. The live site does (worker/site-film.ts); a plain file server may send it whole, and Chrome then ends with an error instead.
 */
const startAgain = (film: HTMLVideoElement) => {
  film.load();
  start(film);
};

/**
 * The film in one of its two cuts, over its poster. Nothing of it is asked for until the page has loaded and its first edge comes on screen; it
 * then plays once, without sound, while it is in view, and rests on its last frame. A visitor who wants less motion or saves data
 * gets the poster and Play. Pause is always there while it plays (WCAG 2.2.2).
 */
export function FilmPlayer({ label, words, poster }: FilmPlayerProps) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** The visitor stopped it, or it has ended: coming into view starts nothing. */
  const stopped = useRef(false);
  const [cut, setCut] = useState<Cut | null>(null);
  const [state, setState] = useState<State>("waiting");
  const [seen, setSeen] = useState(false);
  const [sound, setSound] = useState(false);

  /** The film of this screen's size, chosen once, so the two cuts are never both downloaded. */
  const load = useCallback(() => {
    if (!video.current) flushSync(() => setCut(matchMedia(WIDE).matches ? "wide" : "tall"));
    return video.current;
  }, []);

  useEffect(() => {
    const node = box.current;
    if (!node || wantsStill() || typeof IntersectionObserver === "undefined") return;
    let near: IntersectionObserver | undefined;
    let view: IntersectionObserver | undefined;
    const watch = () => {
      near = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near?.disconnect();
        load();
        view?.observe(node);
      });
      view = new IntersectionObserver(
        ([entry]) => {
          const film = video.current;
          if (!film || !entry || stopped.current) return;
          if (entry.isIntersecting) start(film);
          else if (film.muted) film.pause();
        },
        { threshold: 0.4 },
      );
      near.observe(node);
    };
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      near?.disconnect();
      view?.disconnect();
    };
  }, [load]);

  const playOrPause = () => {
    const film = load();
    if (!film) return;
    stopped.current = state === "playing";
    if (stopped.current) film.pause();
    else {
      film.muted = !sound;
      if (film.ended || film.error) startAgain(film);
      else start(film);
    }
  };
  const soundOnOrOff = () => {
    const film = load();
    if (!film) return;
    const on = !sound;
    setSound(on);
    film.muted = !on;
    if (!on) return;
    // The sound belongs to the whole film: it starts again with it.
    stopped.current = false;
    startAgain(film);
  };

  const [says, icon] = state === "playing" ? [words.pause, PAUSE] : state === "ended" ? [words.again, AGAIN] : [words.play, PLAY];
  return (
    <div ref={box} className="relative aspect-9/16 w-full max-w-92 overflow-hidden rounded-panel bg-tint shadow-card md:aspect-16/9 md:max-w-none">
      <div className={seen ? "invisible" : undefined}>{poster}</div>
      {cut ? (
        <video
          ref={video}
          aria-label={label}
          className={`absolute inset-0 size-full object-contain ${seen ? "" : "invisible"}`}
          muted
          playsInline
          preload="auto"
          onPlaying={() => {
            setSeen(true);
            setState("playing");
          }}
          onEmptied={() => setSeen(false)}
          onError={() => setState("paused")}
          onPause={(event) => setState(event.currentTarget.ended ? "ended" : "paused")}
          onEnded={() => {
            stopped.current = true;
            setState("ended");
          }}
        >
          <source src={FILM[cut].webm} type="video/webm" />
          <source src={FILM[cut].mp4} type="video/mp4" />
        </video>
      ) : null}
      <div className="absolute bottom-3 left-3 flex flex-wrap gap-2 md:bottom-4 md:left-4">
        <button type="button" onClick={playOrPause} className={`${PILL} bg-ink text-silver`}>
          <Icon path={icon} />
          {says}
        </button>
        <button type="button" aria-pressed={sound} onClick={soundOnOrOff} className={`${PILL} ${sound ? "bg-silver text-ink" : "bg-ink text-silver"}`}>
          <Icon path={sound ? LOUD : SILENT} />
          {words.sound}
        </button>
      </div>
    </div>
  );
}
