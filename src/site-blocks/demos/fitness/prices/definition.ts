import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessPricesDefinition = defineBlock({
  type: "fitness-prices",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio prices",
  description: "What it costs, in plain numbers: an intro month and two memberships, each with a price, a name and a few plain details.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    plans: {
      kind: "list",
      label: "Plans",
      min: 1,
      max: 6,
      of: {
        kind: "object",
        label: "Plan",
        fields: {
          name: { kind: "text", label: "Plan name", max: 40 },
          price: { kind: "text", label: "Price", help: "Such as $99.", max: 8 },
          per: { kind: "text", label: "Per what", word: "Words", max: 24 },
          detail: { kind: "text", label: "Details", word: "Details", max: 160 },
        },
      },
    },
    note: { kind: "text", label: "Words under the prices", max: 240 },
  },
  variants: [{ name: "default", description: "Three columns of heavy numerals on cards; they stack on a phone." }],
  serves: ["priceList"],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    heading: "Prices",
    plans: [{ name: "A sample plan", price: "$100", per: "a month", detail: "Made up." }],
    note: "These numbers are made up.",
  },
});
