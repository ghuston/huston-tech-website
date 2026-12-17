import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The two recordings in public/showcase/<name>/ (`npm run showcase:record`): the size of each film's frame, in pixels. */
export const FILM_FILES = {
  phone: { width: 442, height: 896 },
  computer: { width: 1320, height: 884 },
} as const;
export type FilmName = keyof typeof FILM_FILES;

export type Caption = { step: number; text: string; start: number; end: number };

/** A film's captions, timed to it (captions.json beside the film). Read at build time; none while the film is not recorded. */
export function filmCaptions(name: FilmName): Caption[] {
  const file = join(process.cwd(), "public", "showcase", name, "captions.json");
  if (!existsSync(file)) return [];
  const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
  return Array.isArray(parsed) ? (parsed as Caption[]) : [];
}
