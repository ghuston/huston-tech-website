import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyFooterDefinition = defineBlock({
  type: "therapy-footer",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy footer",
  description: "The sample therapist's footer: the practice name, city and phone number (from its business details), the license line and the emergency notice.",
  source: "site",
  fields: {
    license: { kind: "text", label: "Therapist and license line", max: 120 },
    emergency: { kind: "text", label: "Emergency notice", max: 240 },
  },
  variants: [{ name: "default", description: "Espresso band with cream words; the emergency notice sits last and is as large as the body." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    license: "Sample Therapist, Licensed Marriage and Family Therapist, LMFT 000000 (sample)",
    emergency: "This site isn't monitored for emergencies. If you're in crisis, call or text 988, or call 911.",
  },
});
