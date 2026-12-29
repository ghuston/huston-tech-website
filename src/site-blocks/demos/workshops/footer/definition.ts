import { defineBlock } from "../../../../blocks/schema.ts";

export const workshopsFooterDefinition = defineBlock({
  type: "workshops-footer",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Print studio footer",
  description: "The sample studio's footer: the business's name, city, phone number, email and opening hours, and a link back to the top.",
  source: "site",
  serves: ["hours"],
  fields: {
    top: { kind: "action", label: "Link back to the top", labelMax: 30, required: false },
  },
  variants: [{ name: "default", description: "Deep blue band with the name in heavy white type over a pink offset copy, the contact lines beside it and the link to the top." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample print studio site.",
  example: {
    top: { label: "Back to the top", href: "/demos/workshops#top" },
  },
});
