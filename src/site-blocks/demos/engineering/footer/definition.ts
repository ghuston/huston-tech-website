import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringFooterDefinition = defineBlock({
  type: "engineering-footer",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering footer",
  description:
    "The sample engineer's footer: the firm and license line, the city, a phone number and email, and one line that this is a sample.",
  source: "site",
  fields: {
    license: { kind: "text", label: "License line", max: 100 },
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
    license: "Sample Engineer, PE, C 00000 (sample)",
    note: "Sample site. No real firm.",
  },
});
