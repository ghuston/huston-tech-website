import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyLetterDefinition = defineBlock({
  type: "therapy-letter",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy letter",
  description: "A heading and a few short paragraphs addressed to one person, set like a letter on an oat band, with a photo slot of a plant on a sunlit sill beside it. Used for the partner who was sent the link.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    paragraphs: { kind: "list", label: "Paragraphs", min: 1, max: 5, itemWord: "Paragraph", of: { kind: "object", label: "Paragraph", fields: { text: { kind: "text", label: "Paragraph", word: "Paragraph", max: 420 } } } },
    image: { kind: "image", label: "Photo beside the letter", shape: "4:5", required: false },
  },
  variants: [{ name: "default", description: "On an oat band: the letter in the reading column, the photo beside it (below it on a phone)." }],
  placement: { position: "any", maxPerPage: 2, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "If you're the one who got sent this link",
    paragraphs: [{ text: "Somebody who cares about you sent this page. Reading it with your arms crossed is fair." }],
  },
});
