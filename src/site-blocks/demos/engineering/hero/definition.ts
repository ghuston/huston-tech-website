import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringHeroDefinition = defineBlock({
  type: "engineering-hero",
  title: "Civil engineering opening",
  description:
    "The sample civil engineer's opening: one headline, one sentence, the one action and a note, beside a site plan that draws itself in line art, with its four labels as fields and a title block in the corner of the drawing that lists a few plain facts.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 90 },
    intro: { kind: "text", label: "Sentence under the headline", max: 200 },
    action: { kind: "action", label: "The one action", labelMax: 30 },
    note: { kind: "text", label: "Words under the action", max: 140 },
    planTitle: { kind: "text", label: "Drawing title (on the plan)", max: 24 },
    planPad: { kind: "text", label: "Pad note (on the plan)", max: 24 },
    planLength: { kind: "text", label: "Dimension (on the plan)", max: 16 },
    planRevision: {
      kind: "text",
      label: "Revision note (the redline)",
      max: 16,
    },
    titleBlock: {
      kind: "list",
      label: "Title block cells",
      min: 2,
      max: 6,
      of: {
        kind: "object",
        label: "Cell",
        fields: {
          label: { kind: "text", label: "Small label", max: 24 },
          value: { kind: "text", label: "Value", max: 48 },
        },
      },
    },
  },
  variants: [
    {
      name: "default",
      description:
        "Headline and action on the left, the site plan on the right, the title block in the drawing's lower-right corner.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    title: "Civil engineering for small projects.",
    intro: "Stamped plans and a clear proposal.",
    action: {
      label: "Request a proposal",
      href: "/demos/engineering#proposal",
    },
    note: "A proposal comes back in writing.",
    planTitle: "C-1 / GRADING",
    planPad: "PAD EL 112.0",
    planLength: "182.40 ft",
    planRevision: "REV 1",
    titleBlock: [
      { label: "Prepared by", value: "Example Civil" },
      { label: "Stamped by", value: "PE, C 00000 (sample)" },
    ],
  },
});
