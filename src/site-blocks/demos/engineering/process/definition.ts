import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringProcessDefinition = defineBlock({
  type: "engineering-process",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering process",
  description:
    "How a job runs as a numbered sheet set: each step is a sheet with its number, a title, a few sentences and a typical time, with a photo of survey stakes beside them.",
  source: "site",
  fields: {
    sheet: { kind: "text", label: "Sheet number", max: 8, word: "Small heading" },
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
          code: { kind: "text", label: "Sheet number", max: 8, word: "Small heading" },
          title: { kind: "text", label: "Title", max: 50, word: "Title" },
          text: { kind: "text", label: "Words", max: 260, word: "Description" },
          timing: { kind: "text", label: "Typical time", max: 40, word: "Details" },
        },
      },
    },
    image: {
      kind: "image",
      label: "Photo of survey stakes",
      shape: "4:3",
      required: false,
    },
    photoLog: { kind: "text", label: "Caption under the photo", max: 40, word: "Caption" },
  },
  variants: [
    {
      name: "default",
      description:
        "Sheets laid out in a grid of ruled cards, each with its number in a monospace corner tab.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    sheet: "C-2",
    heading: "How a job runs",
    intro: "Five sheets, in order.",
    photoLog: "FIG. 02 / STAKES",
    steps: [
      {
        code: "C-1",
        title: "Send what you have",
        text: "Plans, address and a goal.",
        timing: "Typical: a day",
      },
      {
        code: "C-2",
        title: "Proposal",
        text: "Scope, fee and schedule in writing.",
        timing: "Typical: 2 to 3 business days",
      },
    ],
  },
});
