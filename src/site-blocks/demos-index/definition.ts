import { defineBlock } from "../../blocks/schema.ts";

export const demosIndexDefinition = defineBlock({
  type: "demos-index",
  buttons: { none: "Each sample has its own two links." },
  title: "The list of sample sites",
  description: "A heading and, for each sample site (docs/demos.md): its name, the trade it is made up for, a sentence, a link to see the site and a link to try editing it.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    items: {
      kind: "list",
      label: "Samples",
      itemWord: "Item",
      min: 1,
      max: 8,
      of: {
        kind: "object",
        label: "Sample site",
        fields: {
          name: { kind: "text", label: "Name", max: 60 },
          trade: { kind: "text", label: "What it is, in a few words", max: 60 },
          blurb: { kind: "text", label: "One sentence", max: 200 },
          see: { kind: "action", label: "See the site", labelMax: 30 },
          edit: { kind: "action", label: "Try editing it", labelMax: 30 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "One large framed screenshot per sample, alternating sides on a wide screen." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "compact", plainWrapper: true },
  motion: { entrance: "none", reason: "Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none." },
  example: {
    heading: "The sample sites",
    items: [
      {
        name: "Example Business",
        trade: "A made-up trade",
        blurb: "One sentence about the sample.",
        see: { label: "See the site", href: "/demos/therapy" },
        edit: { label: "Try editing it", href: "/demos/therapy?try-it" },
      },
    ],
  },
});
