import { existsSync } from "node:fs";
import { join } from "node:path";
import type { FieldMark } from "@/edit-mode/markers";
import { photoFile } from "@/lib/photo-files";

type PictureProps = {
  /** The image's public path with its extension (an image field's `src`, such as `/images/work/systems-1.webp`). */
  src: string;
  /** What the image shows, or "" when it is decorative. */
  alt: string;
  className?: string;
  /** Edit mode mark for the image field; it sits on a box around the `picture`, and the editor finds the `img` inside. */
  mark?: FieldMark;
};

/** The AVIF twin of a WebP file (`/images/work/systems-1.webp` has `/images/work/systems-1.avif`), or null when the file is not there (an owner's upload has none). */
function avifTwin(src: string): string | null {
  if (!src.endsWith(".webp")) return null;
  const twin = `${src.slice(0, -".webp".length)}.avif`;
  return existsSync(join(process.cwd(), "public", twin)) ? twin : null;
}

/**
 * A pre-sized screenshot (docs/STYLE-GUIDE.md §7.34): the file at `src` with its AVIF twin as a `source` when one sits
 * beside it, explicit size read from the file, lazy-loaded. Never used in the first screen. Server only (it reads files).
 * A plain `picture`, not next/image: unoptimized in the static export, next/image renders one `img` with no AVIF
 * `source`. In Edit mode and try-it the editor sets the `source` aside while a swapped photo shows (a browser prefers a
 * `source` over the `img`), so the AVIF stays on every build.
 */
export function Picture({ src, alt, className = "", mark }: PictureProps) {
  const { width, height } = photoFile(src);
  const twin = avifTwin(src);
  const picture = (
    <picture>
      {twin ? <source type="image/avif" srcSet={twin} /> : null}
      <img src={src} width={width} height={height} alt={alt} loading="lazy" decoding="async" className={className} />
    </picture>
  );
  // The editor gives a marked field role="button", which a `picture` may not take, so a mark goes on a plain box around it.
  return mark && Object.keys(mark).length > 0 ? <div {...mark}>{picture}</div> : picture;
}
