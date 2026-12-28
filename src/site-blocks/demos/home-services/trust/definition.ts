import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesTrustDefinition = defineBlock({
  type: "home-services-trust",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services license band",
  description: "A slim band that states the license and insurance line in full, with one plain sentence about what it means for the homeowner.",
  source: "site",
  fields: {
    line: { kind: "text", label: "License and insurance", max: 90 },
    text: { kind: "text", label: "Words", max: 260 },
  },
  variants: [{ name: "default", description: "A slate green rounded band with the line in large type and the words beside it." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: { line: "Licensed and insured, CSLB 000000 (sample)", text: "Ask to see the license and the insurance certificate at your estimate." },
});
