import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringBandDefinition = defineBlock({
  type: "engineering-band",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering photo band",
  description:
    "A full-width photo of a graded site between the opening and the first section, framed in thin rules with its photo-log label under it.",
  source: "site",
  fields: {
    image: {
      kind: "image",
      label: "Photo of graded lots from above",
      shape: "16:9",
      required: false,
    },
    photoLog: { kind: "text", label: "Caption under the photo", max: 40, word: "Caption" },
  },
  variants: [
    {
      name: "default",
      description: "One wide photo in the sheet's column, label below.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: { photoLog: "FIG. 01 / SITE" },
});
