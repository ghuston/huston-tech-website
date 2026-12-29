import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringHeroDefinition = defineBlock({
  type: "engineering-hero",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering opening",
  description:
    "The sample civil engineer's opening: one headline, one sentence, the one action and a note, beside a site plan that draws itself in line art, with its four labels as fields and a title block in the corner of the drawing that lists a few plain facts.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 90 },
    intro: { kind: "text", label: "Words under the headline", max: 200 },
    action: { kind: "action", label: "Button", labelMax: 30, required: false },
    note: { kind: "text", label: "Words under the button", max: 140 },
    planTitle: { kind: "text", label: "Drawing title on the plan", max: 24 },
    planPad: { kind: "text", label: "Height note on the plan", max: 24 },
    planLength: { kind: "text", label: "Length on the plan", max: 16 },
    planRevision: {
      kind: "text",
      label: "Red note on the plan",
      max: 16,
    },
    preparedLabel: { kind: "text", label: "Words over the firm's name", max: 24, word: "Small heading" },
    titleBlock: {
      kind: "list",
      label: "Facts in the drawing's corner",
      min: 1,
      max: 5,
      itemWord: "Item",
      of: {
        kind: "object",
        label: "Fact",
        fields: {
          label: { kind: "text", label: "Small heading", max: 24, word: "Small heading" },
          value: { kind: "text", label: "Words", max: 48, word: "Words" },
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
    preparedLabel: "Prepared by",
    titleBlock: [
      { label: "Stamped by", value: "PE, C 00000 (sample)" },
    ],
  },
});
