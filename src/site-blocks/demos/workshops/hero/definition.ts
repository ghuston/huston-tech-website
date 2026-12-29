import { defineBlock } from "../../../../blocks/schema.ts";

export const workshopsHeroDefinition = defineBlock({
  type: "workshops-hero",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Print studio opening",
  description: "The sample print studio's first screen: a big pink field with the headline overprinted in blue, a paper card with a sentence, two actions and a few plain facts, and one photo set into the field like a print.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 80 },
    intro: { kind: "text", label: "Words under the heading", max: 240 },
    book: { kind: "action", label: "First button", labelMax: 24, required: false },
    gift: { kind: "action", label: "Second button", labelMax: 30, required: false },
    facts: {
      kind: "list",
      label: "Short facts",
      min: 2,
      max: 4,
      of: { kind: "object", label: "Fact", fields: { text: { kind: "text", label: "Fact", max: 60 } } },
    },
    image: { kind: "image", phoneCopy: true, label: "Photo", shape: "4:3", required: false },
  },
  variants: [{ name: "default", description: "Fluorescent pink field, the headline in heavy blue type with a white offset copy that prints in two passes on load, the photo as a tilted print with a violet offset." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "The headline plays its own two-pass print in the demo stylesheet." },
  notInPicker: "It belongs only to the sample print studio site.",
  example: {
    title: "Two hours, two inks, one thing you made.",
    intro: "A small print studio.",
    book: { label: "Book a class", href: "/demos/workshops#book-a-class" },
    gift: { label: "Buy a gift certificate", href: "/demos/workshops#gift-certificates" },
    facts: [{ text: "Six people in a class, at most" }, { text: "Everything is included" }],
  },
});
