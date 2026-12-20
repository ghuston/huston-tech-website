import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryHeaderDefinition = defineBlock({
  type: "bakery-header",
  title: "Bakery header",
  description: "The sample bakery's header: a striped awning, the name painted as a shop sign with a small drawn orange, the phone number and one link to the order-ahead form. There is no menu; the page is one long sheet.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Bakery name", max: 40 },
    descriptor: { kind: "text", label: "Words under the name", max: 60 },
    phone: { kind: "action", label: "Phone number (label is the number as written, link is tel:)", labelMax: 24 },
    action: { kind: "action", label: "Order-ahead link", labelMax: 30 },
  },
  variants: [{ name: "default", description: "Green and white awning with scalloped edge over a butter-colored bar: the sign on the left, the phone and the order button on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    name: "Example Bakery",
    descriptor: "Bakehouse and cafe, Fullerton",
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
    action: { label: "Order ahead", href: "/demos/bakery#order" },
  },
});
