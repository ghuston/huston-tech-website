import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyAboutDefinition = defineBlock({
  type: "therapy-about",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy about",
  description: "A short first-person introduction by the therapist beside a designed initials block (never a face), with the license line under it.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    initials: { kind: "text", label: "Initials", max: 3 },
    paragraphs: { kind: "list", label: "Paragraphs", min: 1, max: 4, itemWord: "Paragraph", of: { kind: "object", label: "Paragraph", fields: { text: { kind: "text", label: "Paragraph", word: "Paragraph", max: 460 } } } },
    credential: { kind: "text", label: "License line", max: 120 },
  },
  variants: [{ name: "default", description: "The initials on a sand panel beside the words; they stack on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "Hi, I'm a sample therapist.",
    initials: "ST",
    paragraphs: [{ text: "I work with couples only." }],
    credential: "Licensed Marriage and Family Therapist, LMFT 000000 (sample)",
  },
});
