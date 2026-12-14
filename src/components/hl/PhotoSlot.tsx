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

/** A small stable number from the slot id, so each slot keeps its own composition from build to build. */
function seedOf(slot: string): number {
  let h = 0;
  for (const ch of slot) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/**
 * The quiet picture that stands in for a photo that is not placed yet: hairline shapes, a dotted field, one green and
 * one rust mark. Three compositions, chosen and mirrored by the slot id, so two slots on one page never look the same.
 * Decorative, no words.
 */
function SlotArt({ slot }: { slot: string }) {
  const seed = seedOf(slot);
  const variant = seed % 3;
  const flip = (seed >> 3) % 2 === 1;
  const dots = `slot-dots-${seed.toString(36)}`;
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={dots} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" className="fill-hairline" />
        </pattern>
      </defs>
      <g transform={flip ? "translate(300 0) scale(-1 1)" : undefined}>
        {variant === 0 ? (
          <>
            <rect x="170" y="14" width="116" height="84" fill={`url(#${dots})`} />
            <g fill="none" strokeWidth="1.5" className="stroke-hairline">
              <circle cx="86" cy="150" r="48" />
              <circle cx="86" cy="150" r="72" />
              <circle cx="86" cy="150" r="98" />
            </g>
            <circle cx="214" cy="128" r="16" className="fill-green" opacity="0.85" />
            <rect x="236" y="56" width="22" height="22" rx="5" className="fill-rust" opacity="0.8" />
          </>
        ) : variant === 1 ? (
          <>
            <rect x="0" y="128" width="300" height="72" fill={`url(#${dots})`} />
            <g fill="none" strokeWidth="1.5" className="stroke-hairline">
              <line x1="0" y1="128" x2="300" y2="128" />
              <path d="M24 128 C 70 70, 130 70, 176 128" />
              <path d="M120 128 C 170 52, 250 52, 296 128" />
            </g>
            <circle cx="232" cy="54" r="20" className="fill-green" opacity="0.85" />
            <rect x="58" y="146" width="40" height="10" rx="5" className="fill-rust" opacity="0.8" />
          </>
        ) : (
          <>
            <rect x="18" y="18" width="104" height="164" fill={`url(#${dots})`} />
            <g fill="none" strokeWidth="1.5" className="stroke-hairline">
              <rect x="150" y="40" width="110" height="74" rx="10" />
              <rect x="168" y="58" width="110" height="74" rx="10" />
              <rect x="186" y="76" width="110" height="74" rx="10" />
            </g>
            <circle cx="96" cy="150" r="14" className="fill-rust" opacity="0.8" />
            <rect x="200" y="160" width="58" height="12" rx="6" className="fill-green" opacity="0.85" />
          </>
        )}
      </g>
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
      {placeholder ?? <SlotArt slot={slot} />}
    </div>
  );
}
