import { defineBlock } from "../../../../blocks/schema.ts";
import { demoFormFieldList, demoFormWords } from "../../shared/fields.ts";

export const homeServicesEstimateDefinition = defineBlock({
  type: "home-services-estimate",
  title: "Home services estimate form",
  description: "The one action: a heading, a few words and a short estimate form that sends nothing, beside the phone number and what happens after the form. The browser checks the answers; on submit the section shows the success words and a line that says it was a demo form.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    intro: { kind: "text", label: "Words under the heading", max: 300 },
    phone: {
      kind: "object",
      label: "Phone number",
      fields: {
        label: { kind: "text", label: "Number as shown", max: 24 },
        href: { kind: "text", label: "Phone link (tel:)", max: 32, editInPlace: false },
      },
    },
    fields: demoFormFieldList,
    ...demoFormWords,
    nextHeading: { kind: "text", label: "Heading for what happens next", max: 60 },
    next: { kind: "list", label: "What happens next", min: 2, max: 4, of: { kind: "object", label: "Step", fields: { text: { kind: "text", label: "Step", max: 200 } } } },
  },
  variants: [{ name: "default", description: "A slate green rounded panel: the form in a cream card on the left, the phone and the next steps on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    heading: "Book a free in-home estimate",
    intro: "Tell us a little and we'll call to set a time.",
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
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
