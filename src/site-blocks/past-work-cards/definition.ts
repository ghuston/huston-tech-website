import { defineBlock } from "../../blocks/schema.ts";

export const pastWorkCardsDefinition = defineBlock({
  type: "past-work-cards",
  buttons: { none: "Each card has its own link." },
  title: "Past work cards",
  description: "A heading, one line, one to four project cards with a screenshot, a sentence and a link each, and one link under them.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "One line under the heading", max: 120 },
    cards: {
      kind: "list",
      label: "Project cards",
      itemWord: "Item",
      min: 1,
      max: 4,
      of: {
        kind: "object",
        label: "Card",
        fields: {
          name: { kind: "text", label: "Project", max: 60 },
          body: { kind: "text", label: "One sentence", max: 200 },
          link: { kind: "action", label: "Link", labelMax: 40, help: "Usually a project on Past work, written /past-work#name." },
          image: { kind: "image", shape: "16:9", label: "Screenshot", help: "Shown at its own shape, never cropped." },
        },
      },
    },
    more: { kind: "action", label: "Link under the cards", labelMax: 40, required: false },
  },
  variants: [{ name: "default", description: "Heading and line, the cards side by side, then the link." }],
  placement: { position: "any", maxPerPage: 2, rhythm: "section" },
  motion: { entrance: "none", reason: "Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none." },
  example: {
    heading: "Past work",
    intro: "Projects I have built, in a line.",
    cards: [
      {
        name: "A project",
        body: "What it does for its owner, in one sentence.",
        link: { label: "Read the project →", href: "/past-work" },
        image: { src: "/images/examples/vase-and-pears.jpg", alt: "Abstract still life: a pale vase and two pears in soft window light" },
      },
    ],
    more: { label: "See past work →", href: "/past-work" },
  },
});
