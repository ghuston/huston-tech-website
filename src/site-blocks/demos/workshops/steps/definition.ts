import { defineBlock } from "../../../../blocks/schema.ts";

export const workshopsStepsDefinition = defineBlock({
  type: "workshops-steps",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Print studio: how a class goes",
  description: "How a class goes, as four numbered steps (a real sequence), each with a short line.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    steps: {
      kind: "list",
      label: "Steps",
      min: 3,
      max: 5,
      itemWord: "Step",
      of: {
        kind: "object",
        label: "Step",
        fields: {
          title: { kind: "text", label: "Title", max: 40 },
          body: { kind: "text", label: "Description", max: 240 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Four columns on a computer, a single column on a phone, with large blue numerals over a pink offset copy." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample print studio site.",
  example: {
    heading: "How a class goes",
    intro: "A short line.",
    steps: [{ title: "Arrive", body: "Come a few minutes early." }, { title: "Make", body: "We print together." }, { title: "Leave", body: "Take it home." }],
  },
});
