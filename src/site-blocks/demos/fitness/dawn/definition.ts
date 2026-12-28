import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessDawnDefinition = defineBlock({
  type: "fitness-dawn",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio floor photo",
  description: "A wide full-width photo of the empty training floor in early light, with one line set over it.",
  source: "site",
  fields: {
    image: { kind: "image", label: "Photo", shape: "16:9", required: false },
    line: { kind: "text", label: "Line over the photo", max: 120 },
  },
  variants: [{ name: "default", description: "Full-width, wide crop, the line low on the left." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "The demo stylesheet gives the line its own one-time arrival." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: { line: "The floor, early. This is where you'll stand first." },
});
