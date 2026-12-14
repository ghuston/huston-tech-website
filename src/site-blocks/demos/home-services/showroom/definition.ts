import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesShowroomDefinition = defineBlock({
  type: "home-services-showroom",
  title: "Home services showroom",
  description: "The showroom: a wide photo of the sample board, the place and the weekly hours as a clear list, and a short line about what to bring.",
  source: "site",
  fields: {
    eyebrow: { kind: "text", label: "Small label", max: 40 },
    heading: { kind: "text", label: "Heading", max: 80 },
    text: { kind: "text", label: "Words", max: 400 },
    place: { kind: "text", label: "Place line", max: 80 },
    hoursHeading: { kind: "text", label: "Hours label", max: 40 },
    hours: {
      kind: "list",
      label: "Hours",
      min: 2,
      max: 7,
      of: {
        kind: "object",
        label: "Hours line",
        fields: {
          days: { kind: "text", label: "Days", max: 30 },
          times: { kind: "text", label: "Times", max: 30 },
        },
      },
    },
    note: { kind: "text", label: "Line under the hours", max: 200 },
    image: { kind: "image", label: "Photo: the sample board", shape: "16:9", required: false },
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
    hours: [
      { days: "Monday to Friday", times: "9 am to 5:30 pm" },
      { days: "Saturday", times: "10 am to 3 pm" },
    ],
    note: "Estimates happen at your home, not here.",
  },
});
