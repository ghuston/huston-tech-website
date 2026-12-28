import { defineBlock } from "../../../../blocks/schema.ts";
import { demoFormFieldList, demoFormWords } from "../../shared/fields.ts";

export const engineeringProposalDefinition = defineBlock({
  type: "engineering-proposal",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering proposal request",
  description:
    "The one place to ask: a heading, a tap-to-call number, the office hours, a short form that sends nothing and a line on what happens next.",
  source: "site",
  serves: ["hours"],
  fixedAnchor: "proposal",
  fields: {
    sheet: { kind: "text", label: "Sheet number", max: 8, word: "Small heading" },
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    hoursHeading: { kind: "text", label: "Heading over the office hours", max: 40, word: "Small heading" },
    fields: demoFormFieldList,
    ...demoFormWords,
    nextHeading: {
      kind: "text",
      label: "Heading over the next steps",
      max: 40,
    },
    next: {
      kind: "list",
      label: "What happens next",
      min: 1,
      max: 4,
      itemWord: "Step",
      of: {
        kind: "object",
        label: "Step",
        fields: { text: { kind: "text", label: "Step", max: 200 } },
      },
    },
  },
  variants: [
    {
      name: "default",
      description:
        "The form in a ruled box on the left, the call and what happens next on the right; they stack on a phone.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  interactive:
    "The form checks answers and shows its success state with JavaScript. The phone link works without it.",
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    sheet: "C-6",
    heading: "Request a proposal",
    intro: "Tell me about the project.",
    hoursHeading: "Office hours",
    fields: [
      { label: "Name", type: "name", required: true },
      { label: "Email or phone", type: "text", required: true },
    ],
    submitLabel: "Request a proposal",
    successTitle: "Request received.",
    successBody: "A written proposal follows.",
    nextHeading: "What happens next",
    next: [{ text: "I read what you sent." }],
  },
});
