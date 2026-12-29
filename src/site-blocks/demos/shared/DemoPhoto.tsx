import Image from "next/image";
import { photoFile } from "@/lib/photo-files";
import type { ReactNode } from "react";
import type { ImageFocus } from "@/blocks/schema";
import type { FieldMark } from "@/edit-mode/markers";
import { photoSlot, slotFileExists } from "@/lib/photo-slots";

type Props = {
  /** The real photo, once the page file names one (an image field). Until then the designed placeholder is drawn. */
  image?: { src: string; alt: string; focus?: ImageFocus };
  /** Edit mode's mark for the image field; it sits on the box once a real photo is set (the placeholder is not a field value, so it carries none). */
  mark?: FieldMark;
  /** The `sizes` attribute for the real photo. */
  sizes: string;
  /** The placeholder's picture: an on-palette SVG drawn by the demo (decorative, `aria-hidden`). */
  children: ReactNode;
  /** The slot's name for docs/demos.md, such as "therapy/room", written to `data-slot` so a slot can be found in the page. */
  slot: string;
  /** The photo slot's id in src/content/photo-slots.json (such as "therapy/hero-window"). Once `npm run place:photos` has written its file, that photo shows when `image` is not set. */
  slotId?: string;
  className?: string;
};

/**
 * A demo's photo slot (docs/demos.md, "Photo slots"). The photo is, in order: the page's `image` field when set;
 * else the file placed in the slot named by `slotId` (with the slot's alt text); else the demo's own placeholder, which
 * is decorative. The slot's shape comes from the demo's CSS class on `className`.
 */
export function DemoPhoto({ image, mark, sizes, children, slot, slotId, className = "" }: Props) {
  const entry = slotId === undefined ? null : photoSlot(slotId);
  if (slotId !== undefined && entry === null) throw new Error(`Photo slot "${slotId}" is not in src/content/photo-slots.json.`);
  const placed = image ?? (entry !== null && slotFileExists(entry) ? { src: entry.file, alt: entry.alt } : undefined);
  // The phone copy of an uploaded photo (its field asks for one with `phoneCopy`), when the editor made one.
  const small = image === undefined ? undefined : photoFile(image.src).small;
  const picture = placed && <Image src={placed.src} alt={placed.alt} fill sizes={sizes} className="demo-photo-img" />;
  return (
    <div className={`demo-photo ${className}`} data-slot={slot} {...(image === undefined ? {} : mark)}>
      {placed === undefined ? (
        <div className="demo-photo-art" aria-hidden="true">
          {children}
        </div>
      ) : (
        small === undefined ? (
          picture
        ) : (
          <picture>
            <source media="(max-width: 767px)" srcSet={small.src} width={small.width} height={small.height} />
            {picture}
          </picture>
        )
      )}
    </div>
  );
}
