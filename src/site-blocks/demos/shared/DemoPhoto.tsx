import Image from "next/image";
import type { ReactNode } from "react";
import type { ImageFocus } from "@/blocks/schema";
import type { FieldMark } from "@/edit-mode/markers";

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
  className?: string;
};

/**
 * A demo's photo slot (docs/demos.md, "Photo slots"). With no image it draws the demo's own placeholder, which is
 * decorative; once the image field holds a file under public/images/demos/<demo>/ the photo replaces it and its alt text
 * is the picture's name. The slot's shape comes from the demo's CSS class on `className`.
 */
export function DemoPhoto({ image, mark, sizes, children, slot, className = "" }: Props) {
  return (
    <div className={`demo-photo ${className}`} data-slot={slot} {...(image === undefined ? {} : mark)}>
      {image === undefined ? (
        <div className="demo-photo-art" aria-hidden="true">
          {children}
        </div>
      ) : (
        <Image src={image.src} alt={image.alt} fill sizes={sizes} className="demo-photo-img" />
      )}
    </div>
  );
}
