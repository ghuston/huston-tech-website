import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyMomentsDefinition = defineBlock({
  type: "therapy-moments",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy moments",
  description: "A heading and four or five short moments couples will recognize, set as lines between thin rules, with one closing line. They are moments, not diagnoses.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    items: { kind: "list", label: "Moments", min: 3, max: 6, itemWord: "Item", of: { kind: "object", label: "Moment", fields: { text: { kind: "text", label: "Moment", word: "Item", max: 140 } } } },
    closing: { kind: "text", label: "Closing line", max: 200 },
  },
  variants: [{ name: "default", description: "Moments in italic serif between thin clay rules, in the reading column." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "Sound familiar?",
    items: [{ text: "It starts with the dishwasher." }, { text: "It ends with one of you leaving the room." }, { text: "Nobody wins." }],
    closing: "You have had this fight enough times to know all the lines.",
  },
});
