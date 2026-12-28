import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessVisitDefinition = defineBlock({
  type: "fitness-visit",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio what to bring, parking and hours",
  description: "Two plain columns: what to bring to a first session, then where to park, how to find the door and the opening hours.",
  source: "site",
  fields: {
    bringHeading: { kind: "text", label: "Heading for what to bring", max: 40 },
    bring: { kind: "list", label: "What to bring", min: 2, max: 7, of: { kind: "object", label: "Item", fields: { text: { kind: "text", label: "Item", word: "Item", max: 120 } } } },
    parkHeading: { kind: "text", label: "Heading for parking", max: 40 },
    parking: { kind: "list", label: "Parking and finding us", min: 1, max: 5, of: { kind: "object", label: "Line", fields: { text: { kind: "text", label: "Line", word: "Item", max: 200 } } } },
    hoursHeading: { kind: "text", label: "Heading for the hours", max: 40 },
  },
  regionName: ["bringHeading"],
  variants: [{ name: "default", description: "A checklist with square ticks beside a plain list of directions." }],
  serves: ["hours"],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: { bringHeading: "Bring", bring: [{ text: "Water" }, { text: "Flat shoes" }], parkHeading: "Parking", parking: [{ text: "Free lot behind the building." }], hoursHeading: "Hours" },
});
