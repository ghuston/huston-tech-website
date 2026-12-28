import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesFooterDefinition = defineBlock({
  type: "home-services-footer",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services footer",
  description: "The sample showroom's footer: the name, the place, the phone number, the license line and a short note.",
  source: "site",
  fields: {
    place: { kind: "text", label: "Where the showroom is", max: 80, word: "Words" },
    license: { kind: "text", label: "License", max: 90 },
    note: { kind: "text", label: "Words at the bottom", max: 200 },
  },
  variants: [{ name: "default", description: "A deep green footer with the name and the facts in two columns." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    place: "Showroom in Example City, California",
    license: "Licensed and insured, CSLB 000000 (sample)",
    note: "Written quotes. No surprises.",
  },
});
