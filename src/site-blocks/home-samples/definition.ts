import { defineBlock } from "../../blocks/schema.ts";

export const homeSamplesDefinition = defineBlock({
  type: "home-samples",
  buttons: { none: "It ends with a link of its own." },
  title: "Sample sites on Home",
  description: "A heading, a line, a link to all the sample sites and, for each sample, its picture with its name and trade. Each one links to that sample.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Headline", max: 80 },
    line: { kind: "text", label: "Line under the heading", max: 200 },
    link: { kind: "action", label: "Link to all the samples", labelMax: 40, required: false },
    items: {
      kind: "list",
      label: "Samples",
      min: 2,
      max: 8,
      help: "Each picture goes with the sample's address. Huston Logic makes the pictures.",
      itemWord: "Item",
      of: {
        kind: "object",
        label: "Sample site",
        fields: {
          name: { kind: "text", label: "Name", max: 60 },
          trade: { kind: "text", label: "What it is, in a few words", max: 60 },
          href: { kind: "link", label: "Sample site" },
        },
      },
    },
  },
  variants: [{ name: "default", description: "A grid of sample pages, two across on a phone and three across on a wide screen; the whole card is one link." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "samples" },
  motion: { entrance: "none", reason: "This section has no motion of its own (STYLE-GUIDE §9.4); the cards lift a little on hover and focus." },
  example: {
    heading: "Sample sites, each with its own look.",
    line: "One line that says what the samples are.",
    link: { label: "See the sample sites →", href: "/demos" },
    items: [
      { name: "Example Business", trade: "A made-up trade", href: "/demos/therapy" },
      { name: "Another Business", trade: "Another made-up trade", href: "/demos/fitness" },
    ],
  },
});
