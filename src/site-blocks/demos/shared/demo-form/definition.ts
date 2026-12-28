import { defineBlock } from "../../../../blocks/schema.ts";
import { demoFormFieldList, demoFormWords } from "../fields.ts";

export const demoFormDefinition = defineBlock({
  type: "demo-form",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Sample form",
  description: "A short form that sends nothing. The browser checks the answers, then the section shows the success words and a line that says it was a demo form. There is no place for free-text stories unless a field asks for one.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    intro: { kind: "text", label: "Words under the heading", max: 240, required: false },
    fields: demoFormFieldList,
    ...demoFormWords,
  },
  variants: [{ name: "default", description: "The heading and the form in one narrow column, in the sample site's own colors." }],
  placement: { position: "any", maxPerPage: 2, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks; the form answers a tap." },
  interactive: "Checking the answers and showing the success state need JavaScript. Without it the form cannot be submitted, which is the same as a real form that sends nothing.",
  notInPicker: "It belongs only to sample sites.",
  example: {
    heading: "Ask for a call back",
    intro: "This form is a demo.",
    fields: [
      { label: "First name", type: "name", required: true },
      { label: "Phone or email", type: "text", required: true },
    ],
    submitLabel: "Send",
    successTitle: "Thank you. I'll be in touch.",
    successBody: "You'll hear back within one business day.",
  },
});
