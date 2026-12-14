import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringFooterDefinition = defineBlock({
  type: "engineering-footer",
  title: "Civil engineering footer",
  description:
    "The sample engineer's footer: the firm and license line, the city, a phone number and email, and one line that this is a sample.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Firm name", max: 40 },
    license: { kind: "text", label: "License line", max: 100 },
    place: { kind: "text", label: "City", max: 60 },
    phone: {
      kind: "action",
      label: "Phone (label is the number as written, link is tel:)",
      labelMax: 24,
    },
    email: {
      kind: "action",
      label: "Email (label is the address, link is mailto:)",
      labelMax: 40,
    },
    note: { kind: "text", label: "Closing line", max: 200 },
  },
  variants: [
    {
      name: "default",
      description:
        "A dark ink band with the details set in a monospace, ruled like the bottom edge of a sheet.",
    },
  ],
  placement: {
    position: "any",
    maxPerPage: 1,
    rhythm: "flush",
    demo: "bottom",
  },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    name: "Example Civil",
    license: "Sample Engineer, PE, C 00000 (sample)",
    place: "Santa Ana, California",
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
    email: {
      label: "hello@example.example",
      href: "mailto:hello@example.example",
    },
    note: "Sample site. No real firm.",
  },
});
