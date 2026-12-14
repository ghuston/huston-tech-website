import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesFooterDefinition = defineBlock({
  type: "home-services-footer",
  title: "Home services footer",
  description: "The sample showroom's footer: the name, the place, the phone number, the license line and a short note.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Business name", max: 60 },
    place: { kind: "text", label: "Place line", max: 80 },
    phone: {
      kind: "object",
      label: "Phone number",
      fields: {
        label: { kind: "text", label: "Number as shown", max: 24 },
        href: { kind: "text", label: "Phone link (tel:)", max: 32, editInPlace: false },
      },
    },
    license: { kind: "text", label: "License line", max: 90 },
    note: { kind: "text", label: "Note", max: 200 },
  },
  variants: [{ name: "default", description: "A deep green footer with the name and the facts in two columns." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    name: "Example Floors and Remodeling",
    place: "Showroom in Example City, California",
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
    license: "Licensed and insured, CSLB 000000 (sample)",
    note: "Written quotes. No surprises.",
  },
});
