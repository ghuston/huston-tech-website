import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesHeaderDefinition = defineBlock({
  type: "home-services-header",
  title: "Home services header",
  description: "The sample showroom's header: its name and place, the phone number as a tap-to-call link and one button to the estimate form. There is no menu; the page is one long scroll.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Business name", max: 60 },
    place: { kind: "text", label: "Place line", max: 60 },
    phone: {
      kind: "object",
      label: "Phone number",
      fields: {
        label: { kind: "text", label: "Number as shown", max: 24 },
        href: { kind: "text", label: "Phone link (tel:)", max: 32, editInPlace: false },
      },
    },
    action: { kind: "action", label: "Estimate button", labelMax: 40 },
  },
  variants: [{ name: "default", description: "A round oak badge and the name on the left; the number and the button on the right, wrapping under on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    name: "Example Floors and Remodeling",
    place: "Showroom in Example City",
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
    action: { label: "Book a free in-home estimate", href: "/demos/home-services#estimate" },
  },
});
