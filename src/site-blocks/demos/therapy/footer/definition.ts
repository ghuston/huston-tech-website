import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyFooterDefinition = defineBlock({
  type: "therapy-footer",
  title: "Couples therapy footer",
  description: "The sample therapist's footer: the practice name, the license line, the city, the phone number and the emergency notice.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Practice name", max: 60 },
    license: { kind: "text", label: "Therapist and license line", max: 120 },
    place: { kind: "text", label: "City", max: 60 },
    phone: { kind: "action", label: "Phone number (label is the number, link is tel:)", labelMax: 24 },
    emergency: { kind: "text", label: "Emergency notice", max: 240 },
  },
  variants: [{ name: "default", description: "Espresso band with cream words; the emergency notice sits last and is as large as the body." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "bottom" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    name: "Example Couples Therapy",
    license: "Sample Therapist, Licensed Marriage and Family Therapist, LMFT 000000 (sample)",
    place: "Costa Mesa, California",
    phone: { label: "(714) 555-0100", href: "tel:+17145550100" },
    emergency: "This site isn't monitored for emergencies. If you're in crisis, call or text 988, or call 911.",
  },
});
