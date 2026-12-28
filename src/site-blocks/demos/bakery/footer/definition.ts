import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryFooterDefinition = defineBlock({
  type: "bakery-footer",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Bakery footer",
  description: "The sample bakery's footer: the business's name, city, phone, email and opening hours, and a plain allergy line.",
  source: "site",
  fields: {
    allergy: { kind: "text", label: "Allergy line", max: 200 },
  },
  variants: [{ name: "default", description: "Dark rye brown with the name in butter-colored serif type and the contact lines in a row." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    allergy: "Our kitchen handles wheat, milk, eggs and nuts.",
  },
});
