import { defineBlock } from "../../../../blocks/schema.ts";

export const workshopsHeaderDefinition = defineBlock({
  type: "workshops-header",
  title: "Print studio header",
  description: "The sample print studio's header: the name as a two-ink wordmark in type, the city, links to the booking and to gift certificates, and the phone number.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Studio name", max: 40 },
    place: { kind: "text", label: "City line", max: 60 },
    book: { kind: "action", label: "Booking link", labelMax: 24 },
    gift: { kind: "action", label: "Gift certificate link", labelMax: 30 },
    phone: { kind: "action", label: "Phone number (label is the number, link is tel:)", labelMax: 24 },
  },
  variants: [{ name: "default", description: "White bar with the name in heavy blue type over a pink offset copy, the two links and the phone on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample print studio site.",
  example: {
    name: "Example Studio",
    place: "Print workshops, Laguna Beach",
    book: { label: "Book a class", href: "/demos/workshops#book-a-class" },
    gift: { label: "Gift certificates", href: "/demos/workshops#gift-certificates" },
    phone: { label: "(949) 555-0100", href: "tel:+19495550100" },
  },
});
