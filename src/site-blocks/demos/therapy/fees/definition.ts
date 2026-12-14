import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyFeesDefinition = defineBlock({
  type: "therapy-fees",
  title: "Couples therapy fees",
  description: "What sessions cost, as a few oversized numbers with their labels, followed by plain paragraphs: out of network, the superbill and the Good Faith Estimate notice.",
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
          amount: { kind: "text", label: "Amount (such as $340)", max: 12 },
          label: { kind: "text", label: "What it is for", max: 60 },
          detail: { kind: "text", label: "Detail", max: 80 },
        },
      },
    },
    paragraphs: { kind: "list", label: "Paragraphs", min: 1, max: 5, of: { kind: "text", label: "Paragraph", max: 420 } },
  },
  variants: [{ name: "default", description: "Amounts in oversized serif beside their labels, between thin rules." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "What it costs",
    rows: [{ amount: "$100", label: "A sample session", detail: "50 minutes" }],
    paragraphs: ["These numbers are made up."],
  },
});
