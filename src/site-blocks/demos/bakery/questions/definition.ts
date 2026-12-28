import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryQuestionsDefinition = defineBlock({
  type: "bakery-questions",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Bakery questions",
  description: "Four or five questions a neighbor asks (allergies, gluten, when the bread sells out, whole cakes, parking), each opening to a short plain answer.",
  source: "site",
  serves: ["faq"],
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    items: {
      kind: "list",
      label: "Questions",
      min: 3,
      max: 8,
      itemWord: "Question",
      of: {
        kind: "object",
        label: "Question",
        fields: {
          question: { kind: "text", label: "Question", max: 100 },
          answer: { kind: "text", label: "Answer", max: 420 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Serif question lines between dotted rules; each opens in place." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    heading: "Questions",
    items: [
      { question: "A sample question?", answer: "A sample answer." },
      { question: "Another sample question?", answer: "Another sample answer." },
      { question: "A third sample question?", answer: "A third sample answer." },
    ],
  },
});
