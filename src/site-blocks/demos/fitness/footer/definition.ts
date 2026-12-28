import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessFooterDefinition = defineBlock({
  type: "fitness-footer",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio footer",
  description: "The sample studio's footer: the studio's name, city and phone number (from its business details) and one health line.",
  source: "site",
  fields: {
    health: { kind: "text", label: "Health line", max: 240 },
  },
  variants: [{ name: "default", description: "Charcoal band with the name in heavy type; the health line sits last." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    health: "Check with your doctor before you start something new.",
  },
});
