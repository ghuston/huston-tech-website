import text from "@/content/showcase-film.json";

export type Cut = "wide" | "tall";

/** The width from which a screen gets the wide cut. */
export const WIDE = "(min-width: 768px)";

const files = (cut: Cut, width: number, height: number) => ({ mp4: `/showcase/film/film-${cut}.mp4`, webm: `/showcase/film/film-${cut}.webm`, poster: { src: `/showcase/film/poster-${cut}.webp`, width, height } });
/** The film's files, made by `npm run film` (scripts/film/): each cut with its poster. */
export const FILM = { wide: files("wide", 1280, 720), tall: files("tall", 720, 1280) } as const;

/** What the film shows, moment by moment: the words in the picture (the timeline's, held to it by a test) and what happens. */
export const filmText: { words: string; shows: string }[] = text.moments;
