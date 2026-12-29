import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessHeroDefinition = defineBlock({
  type: "fitness-hero",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio opening and schedule",
  description: "The sample studio's opening: a full-width photo of the barbell with the headline over it, one sentence, the one action and three big numbers.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 100 },
    intro: { kind: "text", label: "Words under the headline", max: 200 },
    action: { kind: "action", label: "Main button", labelMax: 40, required: false },
    note: { kind: "text", label: "Words under the button", max: 120 },
    image: { kind: "image", label: "Photo behind the headline", shape: "16:9", required: false },
    facts: {
      kind: "list",
      label: "Big numbers",
      min: 2,
      max: 3,
      of: {
        kind: "object",
        label: "Number",
        fields: {
          number: { kind: "text", label: "Number", max: 6 },
          label: { kind: "text", label: "What it counts", max: 40 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Full-width photo, heavy headline set low over it, orange action, three big numbers in a ruled strip." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "The hero lines play their own entrance in the demo stylesheet." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    title: "Strength training for people who haven't lifted since high school.",
    intro: "Small groups, a coach on every lift.",
    action: { label: "Book a free first session", href: "/demos/fitness#first-session" },
    note: "No card needed.",
    facts: [
      { number: "6", label: "people per class, at most" },
      { number: "50", label: "minutes" },
    ],
  },
});
