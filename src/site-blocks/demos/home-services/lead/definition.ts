import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesLeadDefinition = defineBlock({
  type: "home-services-lead",
  title: "Home services section heading",
  description: "A large heading with a short paragraph that opens a part of the page, such as what things cost.",
  source: "site",
  fields: {
    eyebrow: { kind: "text", label: "Small label", max: 40 },
    heading: { kind: "text", label: "Heading", max: 80 },
    text: { kind: "text", label: "Words", max: 420 },
  },
  variants: [{ name: "default", description: "Label, heading and paragraph on cream, left aligned." }],
  placement: { position: "any", maxPerPage: 2, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: { eyebrow: "What things cost", heading: "Ranges first, a price in writing second.", text: "These are typical ranges for our area." },
});
