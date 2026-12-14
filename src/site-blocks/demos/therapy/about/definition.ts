import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyAboutDefinition = defineBlock({
  type: "therapy-about",
  title: "Couples therapy about",
  description: "A short first-person introduction by the therapist beside a designed initials block (never a face), with the license line under it.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    initials: { kind: "text", label: "Initials in the portrait block", max: 3 },
    paragraphs: { kind: "list", label: "Paragraphs", min: 1, max: 4, of: { kind: "text", label: "Paragraph", max: 460 } },
    credential: { kind: "text", label: "License line", max: 120 },
  },
  variants: [{ name: "default", description: "The initials on a sand panel beside the words; they stack on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    heading: "Hi, I'm a sample therapist.",
    initials: "ST",
    paragraphs: ["I work with couples only."],
    credential: "Licensed Marriage and Family Therapist, LMFT 000000 (sample)",
  },
});
