import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryHeaderDefinition = defineBlock({
  type: "bakery-header",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Bakery header",
  description: "The sample bakery's header: a striped awning, the business's name painted as a shop sign with a small drawn orange, the phone number and one link to the order-ahead form. There is no menu; the page is one long sheet.",
  source: "site",
  fields: {
    descriptor: { kind: "text", label: "Words under the name", max: 60 },
    action: { kind: "action", label: "Order button", labelMax: 30, required: false },
  },
  variants: [{ name: "default", description: "Green and white awning with scalloped edge over a butter-colored bar: the sign on the left, the phone and the order button on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    descriptor: "Bakehouse and cafe, Fullerton",
    action: { label: "Order ahead", href: "/demos/bakery#order" },
  },
});
