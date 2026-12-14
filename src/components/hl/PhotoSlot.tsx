import type { ReactNode } from "react";
import type { ImageShape } from "@/blocks/schema";
import { photoSlot, slotFileExists } from "@/lib/photo-slots";
import { Photo } from "./Photo";

const ASPECT: Record<ImageShape, string> = {
  "3:2": "aspect-photo-3-2",
  "4:3": "aspect-photo-4-3",
  "4:5": "aspect-photo-4-5",
  "1:1": "aspect-square",
  "16:9": "aspect-video",
};

/** The quiet picture that stands in for a photo that is not placed yet: soft arcs, a dotted grid, one green and one rust shape. Decorative, no words. */
function SlotArt() {
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="slot-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" className="fill-hairline" />
        </pattern>
      </defs>
      <rect x="170" y="14" width="116" height="84" fill="url(#slot-dots)" />
      <g fill="none" strokeWidth="1.5" className="stroke-hairline">
        <circle cx="86" cy="150" r="48" />
        <circle cx="86" cy="150" r="72" />
        <circle cx="86" cy="150" r="98" />
      </g>
      <circle cx="214" cy="128" r="16" className="fill-green" opacity="0.85" />
      <rect x="236" y="56" width="22" height="22" rx="5" className="fill-rust" opacity="0.8" />
    </svg>
  );
}

type PhotoSlotProps = {
  slot: string;
  sizes: string;
  lead?: boolean;
  className?: string;
  /** A different stand-in for the missing photo (another page's look). It must fill the box and be decorative. */
  placeholder?: ReactNode;
};

/** A photo slot: the placed photo when its file is in public/, else a designed placeholder in the same box. Server only. */
export function PhotoSlot({ slot, sizes, lead = false, className = "", placeholder }: PhotoSlotProps) {
  const entry = photoSlot(slot);
  if (entry === null) throw new Error(`Photo slot "${slot}" is not in src/content/photo-slots.json.`);
  if (slotFileExists(entry)) return <Photo image={{ src: entry.file, alt: entry.alt }} shape={entry.shape} sizes={sizes} lead={lead} className={className} />;
  return (
    <div className={`relative w-full overflow-hidden rounded-card bg-tint ${ASPECT[entry.shape]} ${className}`} aria-hidden="true" data-photo-slot={slot}>
      {placeholder ?? <SlotArt />}
    </div>
  );
}
