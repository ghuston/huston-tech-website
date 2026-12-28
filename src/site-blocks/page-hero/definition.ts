import { defineBlock } from "../../blocks/schema.ts";

export const pageHeroDefinition = defineBlock({
  type: "page-hero",
  buttons: { none: "It has its own buttons; another would compete with them." },
  title: "The top of the page",
  description: "The top of an inner page: a small line above, the page headline and a short introduction, with a quarter of the logo ring and a soft glow in the corner.",
  source: "site",
  fields: {
    eyebrow: { kind: "text", label: "Small line above the headline", max: 60, required: false },
    title: { kind: "text", label: "Headline", max: 90, help: "The page's one main heading." },
    intro: { kind: "text", label: "Introduction", max: 400, required: false },
    introLink: { kind: "action", label: "Link inside the introduction", labelMax: 80, required: false, help: "Sits right after the introduction text; the words that follow it go in 'After the link'." },
    introAfter: { kind: "text", label: "After the link", max: 120, required: false },
    cta: { kind: "action", label: "Button", labelMax: 60, required: false, help: "The address @booking means your booking link. A button that opens the editor to try shows only while that is turned on." },
    fallbackCta: {
      kind: "object",
      label: "Button when trying the editor is off",
      required: false,
      fields: {
        label: { kind: "text", label: "Button words", max: 60 },
        href: { kind: "text", label: "Address", max: 80, editInPlace: false, help: "Written as /contact?topic=website, so the contact form knows what it is about." },
      },
    },
  },
  noRegion: true,
  variants: [{ name: "default", description: "Left-aligned, with the ring and a green glow in the top-right corner." }],
  placement: { position: "first", maxPerPage: 1, rhythm: "hero" },
  motion: { entrance: "none", reason: "The first block is the first paint, and the ring and glow are static (STYLE-GUIDE §7.25)." },
  example: {
    eyebrow: "A short line that sets the scene",
    title: "A headline that says what this page is about",
    intro: "One or two sentences that say more about the page.",
  },
});
