import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesStepsDefinition = defineBlock({
  type: "home-services-steps",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services job steps",
  description: "How a job goes, in order, from the estimate to the final walkthrough: numbered steps joined by a line, each with a title, a few words and who is there.",
  source: "site",
  fields: {
    eyebrow: { kind: "text", label: "Small heading", max: 40 },
    heading: { kind: "text", label: "Heading", max: 80 },
    steps: {
      kind: "list",
      label: "Steps",
      min: 3,
      max: 7,
      itemWord: "Step",
      of: {
        kind: "object",
        label: "Step",
        fields: {
          title: { kind: "text", label: "Title", max: 50, word: "Title" },
          who: { kind: "text", label: "Who shows up", max: 60, word: "Details" },
          text: { kind: "text", label: "Words", max: 320, word: "Description" },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Round numbered markers on a vertical line, each step in a rounded card." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    eyebrow: "How a job goes",
    heading: "From the first visit to the last walkthrough",
    steps: [
      { title: "Estimate at your home", who: "Our estimator", text: "We measure and listen." },
      { title: "Written quote", who: "Our office", text: "You get every number on paper." },
      { title: "Walkthrough", who: "Your project lead", text: "We go through the finished work together." },
    ],
  },
});
