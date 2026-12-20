import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringProcessDefinition = defineBlock({
  type: "engineering-process",
  title: "Civil engineering process",
  description:
    "How a job runs as a numbered sheet set: each step is a sheet with its number, a title, a few sentences and a typical time, with a photo of survey stakes beside them.",
  source: "site",
  fields: {
    sheet: { kind: "text", label: "Sheet code", max: 8 },
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    steps: {
      kind: "list",
      label: "Sheets",
      min: 2,
      max: 6,
      of: {
        kind: "object",
        label: "Sheet",
        fields: {
          code: { kind: "text", label: "Sheet number", max: 8 },
          title: { kind: "text", label: "Title", max: 50 },
          text: { kind: "text", label: "Words", max: 260 },
          timing: { kind: "text", label: "Typical time", max: 40 },
        },
      },
    },
    image: {
      kind: "image",
      label: "Photo: survey stakes",
      shape: "4:3",
      required: false,
    },
    photoLog: { kind: "text", label: "Photo-log label", max: 40 },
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
    photoLog: "PHOTO 02 / STAKES",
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
