import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessVisitDefinition = defineBlock({
  type: "fitness-visit",
  title: "Strength studio what to bring and parking",
  description: "Two plain columns: what to bring to a first session, and where to park and how to find the door.",
  source: "site",
  fields: {
    bringHeading: { kind: "text", label: "Heading for what to bring", max: 40 },
    bring: { kind: "list", label: "What to bring", min: 2, max: 7, of: { kind: "object", label: "Item", fields: { text: { kind: "text", label: "Item", max: 120 } } } },
    parkHeading: { kind: "text", label: "Heading for parking", max: 40 },
    parking: { kind: "list", label: "Parking and finding us", min: 1, max: 5, of: { kind: "object", label: "Line", fields: { text: { kind: "text", label: "Line", max: 200 } } } },
  },
  variants: [{ name: "default", description: "A checklist with square ticks beside a plain list of directions." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: { bringHeading: "Bring", bring: [{ text: "Water" }, { text: "Flat shoes" }], parkHeading: "Parking", parking: [{ text: "Free lot behind the building." }] },
});
