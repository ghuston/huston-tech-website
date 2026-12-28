import { defineBlock } from "../../../../blocks/schema.ts";
import { demoFormFieldList, demoFormWords } from "../../shared/fields.ts";

export const homeServicesEstimateDefinition = defineBlock({
  type: "home-services-estimate",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services estimate form",
  description: "The one action: a heading, a few words and a short estimate form that sends nothing, beside the phone number and what happens after the form. The browser checks the answers; on submit the section shows the success words and a line that says it was a demo form.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    intro: { kind: "text", label: "Words under the heading", max: 300 },
    fields: demoFormFieldList,
    ...demoFormWords,
    nextHeading: { kind: "text", label: "Heading over the next steps", max: 60 },
    next: { kind: "list", label: "What happens next", min: 2, max: 4, itemWord: "Step", of: { kind: "object", label: "Step", fields: { text: { kind: "text", label: "Words", max: 200, word: "Words" } } } },
  },
  variants: [{ name: "default", description: "A slate green rounded panel: the form in a cream card on the left, the phone and the next steps on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    heading: "Book a free in-home estimate",
    intro: "Tell us a little and we'll call to set a time.",
    fields: [
      { label: "Your name", type: "name", required: true },
      { label: "Phone", type: "tel", required: true },
    ],
    submitLabel: "Request my estimate",
    successTitle: "Thanks. We'll call you.",
    successBody: "Expect a call within one business day.",
    nextHeading: "What happens next",
    next: [{ text: "We call to pick a time." }, { text: "We visit, measure and listen." }],
  },
});
