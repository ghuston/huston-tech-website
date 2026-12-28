import { defineBlock } from "../../blocks/schema.ts";

export const closingCallDefinition = defineBlock({
  type: "closing-call",
  buttons: { none: "It already holds two buttons of its own." },
  title: "Closing call",
  description: "The last block of a page: a heading (one line, or two in the second voice), an optional sentence, the call button and an optional second link, blended into the page by a soft glow.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Headline, one line", max: 90, required: false, help: "Use this, or the first and second lines below." },
    line1: { kind: "text", label: "Headline, first line", word: "Headline", max: 60, required: false },
    line2: { kind: "text", label: "Headline, second line", word: "Headline", max: 80, required: false },
    body: { kind: "text", label: "Sentence under the heading", max: 240, required: false },
    cta: { kind: "action", label: "Button", labelMax: 60, help: "The address @booking means your booking link." },
    secondary: { kind: "action", label: "Second link", labelMax: 40, required: false },
  },
  noRegion: true,
  variants: [{ name: "default", description: "Left-aligned, with a soft seam glow along its top edge." }],
  placement: { position: "last", maxPerPage: 1, rhythm: "section" },
  motion: { entrance: "none", reason: "Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4); this section has none." },
  example: {
    line1: "A first line in the heading voice.",
    line2: "A second line in the other voice.",
    body: "One sentence that says what happens next.",
    cta: { label: "A label that says what the button does", href: "@booking" },
    secondary: { label: "Or send a quick note →", href: "/contact" },
  },
});
