import { defineBlock } from "../../../../blocks/schema.ts";

export const therapyHeroDefinition = defineBlock({
  type: "therapy-hero",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Couples therapy opening",
  description: "The sample therapist's opening: one oversized headline, one sentence under it, the one action with its note, and a wide photo slot of an armchair beside a window (a designed placeholder until a photo is set).",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 90 },
    intro: { kind: "text", label: "Words under the headline", max: 160 },
    action: { kind: "action", label: "Main button", labelMax: 40, required: false },
    note: { kind: "text", label: "Words under the button", max: 120 },
    image: { kind: "image", phoneCopy: true, label: "Photo of a chair by a window", shape: "3:2", required: false },
  },
  variants: [{ name: "default", description: "Headline across the page in a soft serif, the action in clay, a photo slot below." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample therapy site.",
  example: {
    title: "The same argument, for the fourth time this month.",
    intro: "Couples therapy for two people who are tired of going in circles.",
    action: { label: "Book a free 15-minute call", href: "/demos/therapy#call" },
    note: "Either of you can book. You don't both need to be on the call.",
  },
});
