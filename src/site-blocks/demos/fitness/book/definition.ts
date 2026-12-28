import { defineBlock } from "../../../../blocks/schema.ts";
import { demoFormFieldList, demoFormWords } from "../../shared/fields.ts";

export const fitnessBookDefinition = defineBlock({
  type: "fitness-book",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio booking",
  description: "The one place to book: a heading, a few lines, the studio phone number and email (from its business details) and a short form that sends nothing.",
  source: "site",
  fixedAnchor: "first-session",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    formHeading: { kind: "text", label: "Form heading", max: 60 },
    fields: demoFormFieldList,
    ...demoFormWords,
  },
  variants: [{ name: "default", description: "Heavy heading and the contact lines on the left, the form in an off-white card on the right; they stack on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  interactive: "The form checks answers and shows its success state with JavaScript. The phone and email links work without it.",
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    heading: "Book a free first session",
    intro: "Tell us when.",
    formHeading: "Pick a time",
    fields: [{ label: "First name", type: "name", required: true }, { label: "Phone or email", type: "text", required: true }],
    submitLabel: "Ask for a spot",
    successTitle: "You're on the list.",
    successBody: "We'll confirm by text.",
  },
});
