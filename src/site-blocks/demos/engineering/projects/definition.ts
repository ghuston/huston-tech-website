import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringProjectsDefinition = defineBlock({
  type: "engineering-projects",
  title: "Civil engineering sample projects",
  description:
    "A short list of made-up sample projects as ruled rows: the size, the type, the city and one line about what was drawn, beside a photo of a drainage channel. No outcomes.",
  source: "site",
  fields: {
    sheet: { kind: "text", label: "Sheet code", max: 8 },
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 160 },
    image: {
      kind: "image",
      label: "Photo: a drainage channel",
      shape: "4:3",
      required: false,
    },
    photoLog: { kind: "text", label: "Photo-log label", max: 40 },
    projects: {
      kind: "list",
      label: "Projects",
      min: 2,
      max: 6,
      of: {
        kind: "object",
        label: "Project",
        fields: {
          type: { kind: "text", label: "Type of project", max: 60 },
          size: { kind: "text", label: "Size", max: 24 },
          city: { kind: "text", label: "City", max: 40 },
          scope: { kind: "text", label: "What was drawn", max: 160 },
        },
      },
    },
  },
  variants: [
    {
      name: "default",
      description:
        "Photo on the left, the projects as ruled rows on the right, stacked on a phone.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    sheet: "C-3",
    heading: "Sample projects",
    intro: "Made up.",
    photoLog: "PHOTO 04 / DRAINAGE",
    projects: [
      {
        type: "Small office pad",
        size: "0.8 acres",
        city: "Tustin",
        scope: "Grading and drainage.",
      },
      {
        type: "Infill homes",
        size: "0.4 acres",
        city: "Orange",
        scope: "Grading and utilities.",
      },
    ],
  },
});
