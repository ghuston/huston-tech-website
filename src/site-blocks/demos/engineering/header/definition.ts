import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringHeaderDefinition = defineBlock({
  type: "engineering-header",
  title: "Civil engineering header",
  description:
    "The sample civil engineer's header, drawn like the title block of a drawing sheet: the firm's name and line on the left, a sheet note in the middle and the one action on the right. There is no menu; the page is one sheet.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Firm name", max: 40 },
    line: { kind: "text", label: "Line under the name", max: 80 },
    sheet: { kind: "text", label: "Sheet note", max: 40 },
    action: { kind: "action", label: "The one action", labelMax: 30 },
  },
  variants: [
    {
      name: "default",
      description:
        "Square cells divided by thin blue rules, details in a monospace, the action as a solid blue square button.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    name: "Example Civil",
    line: "Civil engineering for small sites",
    sheet: "SHEET C-0 / INDEX",
    action: {
      label: "Request a proposal",
      href: "/demos/engineering#proposal",
    },
  },
});
