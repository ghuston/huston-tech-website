import { defineBlock } from "../../blocks/schema.ts";

export const outsideWorkDefinition = defineBlock({
  type: "outside-work",
  buttons: { none: "It has its own button." },
  title: "Outside of work",
  description: "A heading, a paragraph and an optional button beside a small cluster of four photos in mixed shapes.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    body: { kind: "text", label: "Paragraph", max: 800, format: "paragraph" },
    cta: { kind: "action", label: "Button", labelMax: 60, required: false, help: "The address @booking means your booking link." },
    wideLarge: { kind: "image", shape: "3:2", label: "Wide photo, large", help: "Spans the top of the cluster." },
    tallLarge: { kind: "image", shape: "4:5", label: "Tall photo, large", help: "Bottom left of the cluster; a mood photo works well here." },
    wideSmall: { kind: "image", shape: "3:2", label: "Wide photo, small", help: "Shown small, so a small file is fine." },
    tallSmall: { kind: "image", shape: "4:5", label: "Tall photo, small", help: "Shown small, so a small file is fine." },
  },
  variants: [{ name: "default", description: "Words on the left, the photo cluster on the right; the words first and the photos below on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "compact", plainWrapper: true },
  motion: { entrance: "none", reason: "Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none." },
  example: {
    heading: "Outside of work",
    body: "A short paragraph about what you do when you are not working, in your own words.",
    cta: { label: "Book a free 20-minute call →", href: "@booking" },
    wideLarge: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" },
    tallLarge: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" },
    wideSmall: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" },
    tallSmall: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" },
  },
});
