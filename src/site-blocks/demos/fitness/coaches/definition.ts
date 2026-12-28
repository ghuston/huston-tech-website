import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessCoachesDefinition = defineBlock({
  type: "fitness-coaches",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio coaches",
  description: "The coaches as initials blocks (never faces), each with a name and one line in their own words.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    coaches: {
      kind: "list",
      label: "Coaches",
      min: 1,
      max: 6,
      itemWord: "Team member",
      of: {
        kind: "object",
        label: "Coach",
        fields: {
          initials: { kind: "text", label: "Initials", word: "Words", max: 3 },
          name: { kind: "text", label: "Name", max: 40 },
          line: { kind: "text", label: "In their words", word: "About", max: 200 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Square initials blocks in orange and charcoal, with the line under each name." }],
  serves: ["team"],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: { heading: "Coaches", coaches: [{ initials: "AB", name: "Sample Coach", line: "I like a clean rep." }] },
});
