import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessStepsDefinition = defineBlock({
  type: "fitness-steps",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio first session",
  description: "What a first session is, step by step: a heading, a sentence and a few numbered steps set with large numerals.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    steps: {
      kind: "list",
      label: "Steps",
      min: 2,
      max: 6,
      itemWord: "Step",
      of: {
        kind: "object",
        label: "Step",
        fields: {
          title: { kind: "text", label: "Step name", max: 50 },
          body: { kind: "text", label: "What happens", max: 260 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Giant numerals in orange beside each step on a charcoal band." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    heading: "Your first session",
    intro: "About an hour.",
    steps: [{ title: "Arrive", body: "Come ten minutes early." }, { title: "Move", body: "We start light." }],
  },
});
