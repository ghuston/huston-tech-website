import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyStepsDefinition = defineBlock({
  type: "therapy-steps",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy steps",
  description: "How it works as three steps in order, each with its length in oversized serif figures, a title and a few sentences, with a photo slot of two cups below.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    steps: {
      kind: "list",
      label: "Steps",
      min: 2,
      max: 4,
      itemWord: "Step",
      of: {
        kind: "object",
        label: "Step",
        fields: {
          length: { kind: "text", label: "Length", help: "Such as 15 min.", word: "Words", max: 16 },
          title: { kind: "text", label: "Title", word: "Title", max: 60 },
          text: { kind: "text", label: "Words", max: 360 },
        },
      },
    },
    image: { kind: "image", label: "Photo of cups", shape: "3:2", required: false },
  },
  variants: [{ name: "default", description: "Steps stacked between thin rules; the length leads each one." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "How it works",
    steps: [
      { length: "15 min", title: "A free call", text: "We talk on the phone and you ask what you want to ask." },
      { length: "75 min", title: "The first session", text: "Both of you come and we start with what each of you wants to change." },
    ],
  },
});
