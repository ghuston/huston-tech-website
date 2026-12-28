import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesFaqDefinition = defineBlock({
  type: "home-services-faq",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services questions",
  description: "A heading and a handful of questions that open to show their answers. Works without JavaScript and by keyboard.",
  source: "site",
  serves: ["faq"],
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
  variants: [{ name: "default", description: "Each question in a rounded card with a round plus that turns to a minus when it opens." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks; an answer opens when it is tapped." },
  notInPicker: "It belongs only to the sample home services site.",
  example: { heading: "Questions", items: [{ question: "Is the estimate free?", answer: "Yes, and it comes with no obligation." }] },
});
