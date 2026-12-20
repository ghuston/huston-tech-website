import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryFooterDefinition = defineBlock({
  type: "bakery-footer",
  title: "Bakery footer",
  description: "The sample bakery's footer: the name, the city, the phone and email, the hours in a sentence and a plain allergy line.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Bakery name", max: 40 },
    place: { kind: "text", label: "City line", max: 60 },
    phone: { kind: "action", label: "Phone number (label is the number as written, link is tel:)", labelMax: 24 },
    email: { kind: "action", label: "Email (label is the address, link is mailto:)", labelMax: 40 },
    hours: { kind: "text", label: "Hours in a sentence", max: 140 },
    allergy: { kind: "text", label: "Allergy line", max: 200 },
  },
  variants: [{ name: "default", description: "Dark rye brown with the name in butter-colored serif type and the contact lines in a row." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    name: "Example Bakery",
    place: "Fullerton, California",
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
    email: { label: "hello@example.example", href: "mailto:hello@example.example" },
    hours: "Open every day but Tuesday.",
    allergy: "Our kitchen handles wheat, milk, eggs and nuts.",
  },
});
