import { defineBlock } from "../../../../blocks/schema.ts";

export const workshopsFooterDefinition = defineBlock({
  type: "workshops-footer",
  title: "Print studio footer",
  description: "The sample studio's footer: the name, the city, the phone number, the email, when the front desk is open and a link back to the top.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Studio name", max: 40 },
    place: { kind: "text", label: "City", max: 60 },
    phone: { kind: "action", label: "Phone number (label is the number, link is tel:)", labelMax: 24 },
    email: { kind: "action", label: "Email (label is the address, link is mailto:)", labelMax: 40 },
    hours: { kind: "text", label: "When the front desk is open", max: 120 },
    top: { kind: "action", label: "Link back to the top", labelMax: 30 },
  },
  variants: [{ name: "default", description: "Deep blue band with the name in heavy white type over a pink offset copy, the contact lines beside it and the link to the top." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample print studio site.",
  example: {
    name: "Example Studio",
    place: "Laguna Beach, California",
    phone: { label: "(949) 555-0100", href: "tel:+19495550100" },
    email: { label: "hello@example.example", href: "mailto:hello@example.example" },
    hours: "Front desk open weekdays, 10 am to 6 pm.",
    top: { label: "Back to the top", href: "/demos/workshops#top" },
  },
});
