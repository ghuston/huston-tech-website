import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringHeaderDefinition = defineBlock({
  type: "engineering-header",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering header",
  description:
    "The sample civil engineer's header, drawn like the title block of a drawing sheet: the firm's name and line on the left, a sheet note in the middle and the one action on the right. There is no menu; the page is one sheet.",
  source: "site",
  fields: {
    line: { kind: "text", label: "Words under the name", max: 80 },
    sheet: { kind: "text", label: "Note on the sheet", max: 40, word: "Small heading" },
    action: { kind: "action", label: "Button", labelMax: 30, required: false },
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
    line: "Civil engineering for small sites",
    sheet: "SHEET C-0 / INDEX",
    action: {
      label: "Request a proposal",
      href: "/demos/engineering#proposal",
    },
  },
});
