import { defineBlock } from "../../../../blocks/schema.ts";
import { demoFormFieldList, demoFormWords } from "../../shared/fields.ts";

export const therapyContactDefinition = defineBlock({
  type: "therapy-contact",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy contact",
  description: "The one place to book: a wide photo slot of a quiet path, a heading, a tap-to-call number and the office hours (both from its business details), a short form that sends nothing (no free-text box) and, beside it, what happens next in a few steps.",
  source: "site",
  fixedAnchor: "call",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 160 },
    hoursHeading: { kind: "text", label: "Words above the office hours", max: 40 },
    formHeading: { kind: "text", label: "Form heading", max: 60 },
    fields: demoFormFieldList,
    ...demoFormWords,
    image: { kind: "image", label: "Photo of a path through trees", shape: "16:9", required: false },
    nextHeading: { kind: "text", label: "Heading for the next steps", max: 40 },
    next: { kind: "list", label: "What happens next", min: 2, max: 5, itemWord: "Step", of: { kind: "object", label: "Step", fields: { text: { kind: "text", label: "Step", word: "Step", max: 240 } } } },
  },
  variants: [{ name: "default", description: "The call and the form on the left, what happens next on the right; they stack on a phone." }],
  serves: ["hours"],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  interactive: "The form checks answers and shows its success state with JavaScript. The phone link works without it.",
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "Book a free 15-minute call",
    intro: "Either of you can book.",
    hoursHeading: "Office hours",
    formHeading: "Or ask me to call you",
    fields: [
      { label: "First name", type: "name", required: true },
      { label: "Phone or email", type: "text", required: true },
    ],
    submitLabel: "Ask for a call",
    successTitle: "Got it. I'll call you.",
    successBody: "Within one business day.",
    nextHeading: "What happens next",
    next: [{ text: "I call you." }, { text: "We talk for fifteen minutes." }],
  },
});
