import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyQuestionsDefinition = defineBlock({
  type: "therapy-questions",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy questions",
  description: "A heading and a handful of questions that open to show their answers. Works without JavaScript and by keyboard.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    items: {
      kind: "list",
      label: "Questions",
      min: 1,
      max: 8,
      itemWord: "Question",
      of: {
        kind: "object",
        label: "Question",
        fields: {
          question: { kind: "text", label: "Question", max: 120 },
          answer: { kind: "text", label: "Answer", max: 500 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Questions in serif between thin rules, each opening with a plus that turns to a minus." }],
  serves: ["faq"],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks; an answer opens when it is tapped." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "Questions",
    items: [{ question: "Do we both have to come?", answer: "For the sessions, yes." }],
  },
});
