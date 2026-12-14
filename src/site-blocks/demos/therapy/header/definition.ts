import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyHeaderDefinition = defineBlock({
  type: "therapy-header",
  title: "Couples therapy header",
  description: "The sample therapist's header: the practice name, the full license line and one link to the call. There is no menu; the page is one letter.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Practice name", max: 60 },
    license: { kind: "text", label: "Therapist and license line", max: 120 },
    action: { kind: "action", label: "Call link", labelMax: 40 },
  },
  variants: [{ name: "default", description: "The name in a soft serif on the left, the call link on the right, a thin clay rule under both." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    name: "Example Couples Therapy",
    license: "Sample Therapist, Licensed Marriage and Family Therapist, LMFT 000000 (sample)",
    action: { label: "Book a free 15-minute call", href: "/demos/therapy#call" },
  },
});
