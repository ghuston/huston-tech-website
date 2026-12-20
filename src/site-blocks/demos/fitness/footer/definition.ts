import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessFooterDefinition = defineBlock({
  type: "fitness-footer",
  title: "Strength studio footer",
  description: "The sample studio's footer: the name, the city, the phone number and one health line.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Studio name", max: 40 },
    place: { kind: "text", label: "City", max: 60 },
    phone: { kind: "action", label: "Phone number (label is the number, link is tel:)", labelMax: 24 },
    health: { kind: "text", label: "Health line", max: 240 },
  },
  variants: [{ name: "default", description: "Charcoal band with the name in heavy type; the health line sits last." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    name: "Example Strength",
    place: "Costa Mesa, California",
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
    health: "Check with your doctor before you start something new.",
  },
});
