import { defineBlock } from "../../../../blocks/schema.ts";
import { demoFormFieldList, demoFormWords } from "../../shared/fields.ts";

export const engineeringProposalDefinition = defineBlock({
  type: "engineering-proposal",
  title: "Civil engineering proposal request",
  description:
    "The one place to ask: a heading, a tap-to-call number, a short form that sends nothing and a line on what happens next.",
  source: "site",
  fixedAnchor: "proposal",
  fields: {
    sheet: { kind: "text", label: "Sheet code", max: 8 },
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    phone: {
      kind: "action",
      label: "Phone number (label is the number as written, link is tel:)",
      labelMax: 24,
    },
    fields: demoFormFieldList,
    ...demoFormWords,
    nextHeading: {
      kind: "text",
      label: "Heading for what happens next",
      max: 40,
    },
    next: {
      kind: "list",
      label: "What happens next",
      min: 1,
      max: 4,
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
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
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
