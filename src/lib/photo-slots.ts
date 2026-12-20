// Build-time only: reads src/content/photo-slots.json and checks public/ for the slot's file. Node fs, so it is never imported by
// worker/ or a client component. A slot is a named place for a photo; until `npm run place:photos` writes its file, a designed
// placeholder shows instead.
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ImageShape } from "@/blocks/schema";
import slotFile from "@/content/photo-slots.json";

export type PhotoSlot = {
  file: string;
  width: number;
  height: number;
  shape: ImageShape;
  alt: string;
  page: string;
  candidate: { url: string; photographer: string; license?: string };
};

const slots = slotFile.slots as Record<string, PhotoSlot>;

/** The slot with this id, or null when it is not in photo-slots.json. */
export function photoSlot(id: string): PhotoSlot | null {
  return slots[id] ?? null;
}

/** True when the slot's file is in public/. */
export function slotFileExists(slot: PhotoSlot): boolean {
  return existsSync(join(process.cwd(), "public", slot.file));
}
