import { defineBlock } from "../../../../blocks/schema.ts";

export const workshopsHeaderDefinition = defineBlock({
  type: "workshops-header",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Print studio header",
  description: "The sample print studio's header: the business's name as a two-ink wordmark in type, the city, links to the booking and to gift certificates, and the phone number.",
  source: "site",
  fields: {
    place: { kind: "text", label: "Words under the name", max: 60 },
    book: { kind: "action", label: "Booking button", labelMax: 24, required: false },
    gift: { kind: "action", label: "Gift certificate link", labelMax: 30, required: false },
  },
  variants: [{ name: "default", description: "White bar with the name in heavy blue type over a pink offset copy, the two links and the phone on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample print studio site.",
  example: {
    place: "Print workshops, Laguna Beach",
    book: { label: "Book a class", href: "/demos/workshops#book-a-class" },
    gift: { label: "Gift certificates", href: "/demos/workshops#gift-certificates" },
  },
});
