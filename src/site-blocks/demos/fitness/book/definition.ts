import { defineBlock } from "../../../../blocks/schema.ts";
import { demoFormFieldList, demoFormWords } from "../../shared/fields.ts";

export const fitnessBookDefinition = defineBlock({
  type: "fitness-book",
  title: "Strength studio booking",
  description: "The one place to book: a heading, a few lines, the studio phone number and a short form that sends nothing.",
  source: "site",
  fixedAnchor: "first-session",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    phone: { kind: "action", label: "Phone number (label is the number as written, link is tel:)", labelMax: 24 },
    email: { kind: "action", label: "Email (label is the address, link is mailto:)", labelMax: 40 },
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
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
    email: { label: "hello@example.example", href: "mailto:hello@example.example" },
    formHeading: "Pick a time",
    fields: [{ label: "First name", type: "name", required: true }, { label: "Phone or email", type: "text", required: true }],
    submitLabel: "Ask for a spot",
    successTitle: "You're on the list.",
    successBody: "We'll confirm by text.",
  },
});
