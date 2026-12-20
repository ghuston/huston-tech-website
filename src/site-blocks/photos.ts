// Smaller copies of this site's own photos, for a section that draws a photo at its own size (docs: README.md in this folder,
// "Photos in your own sections"). Site-owned: the template ships it empty and never changes it. The key is the photo's public
// address; `small` and `phone` are files you made beside it, each with its own size. A photo with no entry has no smaller copy.
//
//   "/images/team/sam.jpg": {
//     small: { src: "/images/team/sam-640.webp", width: 640, height: 427 },
//     phone: { src: "/images/team/sam-400.webp", width: 400, height: 267 },
//   },
import type { Copy } from "../lib/image-size.ts";

export const photoCopies: Record<string, { small?: Copy; phone?: Copy }> = {
  // Home's first screen: the content names the 1200 square; `small` is the 960 copy a wide screen draws, `phone` the 700 × 350 copy (2:1, the whole scene) that a phone and a tablet draw.
  "/images/people/grant-and-anaise-beach-square.webp": {
    small: { src: "/images/people/grant-and-anaise-beach-960.webp", width: 960, height: 960 },
    phone: { src: "/images/people/grant-and-anaise-beach-phone.webp", width: 700, height: 350 },
  },
};

