import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringEngineerDefinition = defineBlock({
  type: "engineering-engineer",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering engineer",
  description:
    "About the sample engineer: an initials block in place of a portrait (never a face), the name, a plainly fake license line and a few short paragraphs.",
  source: "site",
  fields: {
    sheet: { kind: "text", label: "Sheet number", max: 8, word: "Small heading" },
    heading: { kind: "text", label: "Heading", max: 60 },
    initials: { kind: "text", label: "Initials in the block", max: 3 },
    name: { kind: "text", label: "Engineer's name", max: 60 },
    license: { kind: "text", label: "License line", max: 60 },
    paragraphs: {
      kind: "list",
      label: "Paragraphs",
      min: 1,
      max: 4,
      itemWord: "Paragraph",
      of: {
        kind: "object",
        label: "Paragraph",
        fields: { text: { kind: "text", label: "Paragraph", max: 360 } },
      },
    },
  },
  variants: [
    {
      name: "default",
      description:
        "A square initials block with a title-block caption beside two or three paragraphs.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    sheet: "C-4",
    heading: "Who stamps the plans",
    initials: "EC",
    name: "Sample Engineer",
    license: "PE, C 00000 (sample)",
    paragraphs: [{ text: "One engineer, start to finish." }],
  },
});
