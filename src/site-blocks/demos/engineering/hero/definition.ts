import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringHeroDefinition = defineBlock({
  type: "engineering-hero",
  title: "Civil engineering opening",
  description: "The sample civil engineer's opening: one headline, one sentence, the one action and a note, beside a site plan drawn in line art (a photo slot of a graded site), with a title block under both that lists a few plain facts.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 90 },
    intro: { kind: "text", label: "Sentence under the headline", max: 200 },
    action: { kind: "action", label: "The one action", labelMax: 30 },
    note: { kind: "text", label: "Words under the action", max: 140 },
    image: { kind: "image", label: "Photo: a graded site", shape: "3:2", required: false },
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
  variants: [{ name: "default", description: "Headline and action on the left, the site plan on the right, a ruled title block across the bottom." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    title: "Civil engineering for small projects.",
    intro: "Stamped plans and a clear proposal.",
    action: { label: "Request a proposal", href: "/demos/engineering#proposal" },
    note: "A proposal comes back in writing.",
    titleBlock: [
      { label: "Prepared by", value: "Example Civil" },
      { label: "Stamped by", value: "PE, C 00000 (sample)" },
    ],
  },
});
