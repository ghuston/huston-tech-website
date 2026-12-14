import type { ReactNode } from "react";
import type { ImageFocus } from "@/blocks/schema";
import { field } from "@/edit-mode/markers";
import { DemoPhoto } from "../shared/DemoPhoto";

type Props = {
  slot: string;
  image?: { src: string; alt: string; focus?: ImageFocus };
  /** The pointer of the block's image field. */
  imagePointer: string;
  /** The pointer of the block's photo-log field. */
  logPointer: string;
  log: string;
  sizes: string;
  shape: string;
  children: ReactNode;
  className?: string;
};

/** A photo in thin blue rules with its photo-log label under it, like a print pinned to a drawing sheet. */
export function Frame({
  slot,
  image,
  imagePointer,
  logPointer,
  log,
  sizes,
  shape,
  children,
  className = "",
}: Props) {
  return (
    <figure className={`fc-frame ${className}`}>
      <DemoPhoto
        slot={slot}
        slotId={slot}
        image={image}
        mark={field(imagePointer)}
        sizes={sizes}
        className={`fc-photo ${shape}`}
      >
        {children}
      </DemoPhoto>
      <figcaption className="fc-photolog fc-mono" {...field(logPointer)}>
        {log}
      </figcaption>
    </figure>
  );
}
