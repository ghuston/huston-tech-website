import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyFeesDefinition = defineBlock({
  type: "therapy-fees",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy fees",
  description: "What sessions cost, as a few oversized prices with their labels, followed by plain paragraphs: out of network, the superbill and the Good Faith Estimate notice.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    rows: {
      kind: "list",
      label: "Fees",
      min: 1,
      max: 4,
      of: {
        kind: "object",
        label: "Fee",
        fields: {
          price: { kind: "text", label: "Price", help: "Such as $340.", max: 12 },
          label: { kind: "text", label: "What it is for", word: "Name", max: 60 },
          detail: { kind: "text", label: "Details", word: "Details", max: 80 },
        },
      },
    },
    paragraphs: { kind: "list", label: "Paragraphs", min: 1, max: 5, itemWord: "Paragraph", of: { kind: "object", label: "Paragraph", fields: { text: { kind: "text", label: "Paragraph", word: "Paragraph", max: 420 } } } },
  },
  variants: [{ name: "default", description: "Amounts in oversized serif beside their labels, between thin rules." }],
  serves: ["priceList"],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "What it costs",
    rows: [{ price: "$100", label: "A sample session", detail: "50 minutes" }],
    paragraphs: [{ text: "These numbers are made up." }],
  },
});
