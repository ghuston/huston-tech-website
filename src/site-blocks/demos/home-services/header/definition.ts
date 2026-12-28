import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesHeaderDefinition = defineBlock({
  type: "home-services-header",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services header",
  description: "The sample showroom's header: its name and place, the phone number as a tap-to-call link and one button to the estimate form. There is no menu; the page is one long scroll.",
  source: "site",
  fields: {
    place: { kind: "text", label: "Words under the name", max: 60 },
    action: { kind: "action", label: "Button", labelMax: 40, required: false },
  },
  variants: [{ name: "default", description: "A round oak badge and the name on the left; the number and the button on the right, wrapping under on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    place: "Showroom in Example City",
    action: { label: "Book a free in-home estimate", href: "/demos/home-services#estimate" },
  },
});
