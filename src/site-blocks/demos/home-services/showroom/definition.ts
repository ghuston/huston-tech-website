import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesShowroomDefinition = defineBlock({
  type: "home-services-showroom",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services showroom",
  description: "The showroom: a wide photo of the sample board, the place and the weekly hours as a clear list, and a short line about what to bring.",
  source: "site",
  serves: ["hours"],
  fields: {
    eyebrow: { kind: "text", label: "Small heading", max: 40 },
    heading: { kind: "text", label: "Heading", max: 80 },
    text: { kind: "text", label: "Words", max: 400 },
    place: { kind: "text", label: "Where the showroom is", max: 80, word: "Words" },
    hoursHeading: { kind: "text", label: "Heading over the hours", max: 40, word: "Small heading" },
    note: { kind: "text", label: "Words under the hours", max: 200 },
    image: { kind: "image", label: "Photo of the sample board", shape: "16:9", required: false },
  },
  variants: [{ name: "default", description: "A wide photo on top; the words and the hours side by side below, stacking on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    eyebrow: "The showroom",
    heading: "Come and touch the samples",
    text: "Walk the floor and bring a photo of your room.",
    place: "In Example City, California",
    hoursHeading: "Showroom hours",
    note: "Estimates happen at your home, not here.",
  },
});
