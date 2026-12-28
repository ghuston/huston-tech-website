import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringChecklistDefinition = defineBlock({
  type: "engineering-checklist",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering checklist",
  description:
    "A plain checklist of what to send for a proposal, with a closing note and a photo of drawings on a table. The boxes are decoration; nothing is stored.",
  source: "site",
  fields: {
    sheet: { kind: "text", label: "Sheet number", max: 8, word: "Small heading" },
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    items: {
      kind: "list",
      label: "Things to send",
      min: 2,
      max: 10,
      itemWord: "Item",
      of: {
        kind: "object",
        label: "Item",
        fields: { text: { kind: "text", label: "Words", max: 140, word: "Words" } },
      },
    },
    note: { kind: "text", label: "Closing note", max: 220 },
    image: {
      kind: "image",
      label: "Photo of drawings on a table",
      shape: "4:3",
      required: false,
    },
    photoLog: { kind: "text", label: "Caption under the photo", max: 40, word: "Caption" },
  },
  variants: [
    {
      name: "default",
      description:
        "The checklist on the left with square boxes, the photo slot on the right, stacked on a phone.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    sheet: "C-5",
    heading: "What to send",
    intro: "Whatever you have.",
    items: [{ text: "The address" }, { text: "Any plans you have" }],
    note: "Missing something? Send the rest later.",
    photoLog: "FIG. 04 / DESK",
  },
});
