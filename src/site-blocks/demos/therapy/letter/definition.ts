import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyLetterDefinition = defineBlock({
  type: "therapy-letter",
  title: "Couples therapy letter",
  description: "A heading and a few short paragraphs addressed to one person, set like a letter on a band of blush sand. Used for the partner who was sent the link.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    paragraphs: { kind: "list", label: "Paragraphs", min: 1, max: 5, of: { kind: "text", label: "Paragraph", max: 420 } },
  },
  variants: [{ name: "default", description: "On a band of blush sand, in the reading column." }],
  placement: { position: "any", maxPerPage: 2, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "If you're the one who got sent this link",
    paragraphs: ["Somebody who cares about you sent this page. Reading it with your arms crossed is fair."],
  },
});
