import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesWarrantyDefinition = defineBlock({
  type: "home-services-warranty",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services warranty",
  description: "The warranty in plain words: a heading, a few short paragraphs and a row of three plain facts, each a short figure with a label.",
  source: "site",
  fields: {
    eyebrow: { kind: "text", label: "Small heading", max: 40 },
    heading: { kind: "text", label: "Heading", max: 80 },
    paragraphs: { kind: "list", label: "Paragraphs", min: 1, max: 3, itemWord: "Paragraph", of: { kind: "object", label: "Paragraph", fields: { text: { kind: "text", label: "Paragraph", max: 360 } } } },
    facts: {
      kind: "list",
      label: "Facts",
      min: 3,
      max: 3,
      of: {
        kind: "object",
        label: "Fact",
        fields: {
          figure: { kind: "text", label: "Figure", max: 20, word: "Title" },
          label: { kind: "text", label: "What it covers", max: 70, word: "Description" },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Words on the left, three stacked fact cards on the right; stacked on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    eyebrow: "Our warranty",
    heading: "If it's ours, we fix it",
    paragraphs: [{ text: "We stand behind our labor." }],
    facts: [
      { figure: "2 years", label: "on our labor" },
      { figure: "Maker's", label: "terms on materials" },
      { figure: "One call", label: "to reach your project lead" },
    ],
  },
});
