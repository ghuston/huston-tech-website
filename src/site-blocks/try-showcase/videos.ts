import script from "@/content/showcase-script.json";

/** The two recordings in public/showcase/<name>/ (`npm run showcase:record`): the size of each video, in pixels. No frame is drawn in the picture. */
export const VIDEO_FILES = {
  phone: { width: 720, height: 1280 },
  computer: { width: 1280, height: 720 },
} as const;
export type VideoName = keyof typeof VIDEO_FILES;

type Beat = { action: string; cards: string[]; typed?: string; computer?: { cards: string[] } };

/** The words of one video in order, one entry per beat (`beat-N.webp` is the still of beat N). The words are burned into the picture; this is their text. */
export function videoBeats(name: VideoName): { beat: number; lines: string[]; typed?: string }[] {
  return (script.beats as Beat[]).map((beat, index) => ({
    beat: index + 1,
    lines: name === "computer" && beat.computer ? beat.computer.cards : beat.cards,
    ...(beat.typed ? { typed: beat.typed } : {}),
  }));
}

/** Fills `{token}` placeholders in a content string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}
