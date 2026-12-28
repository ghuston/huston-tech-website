import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringServicesDefinition = defineBlock({
  type: "engineering-services",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Civil engineering deliverables",
  description:
    "A real table of what the sample engineer delivers: each deliverable with a sheet code, what it covers and a typical timeline in weeks. It stays a table on a phone.",
  source: "site",
  serves: ["services"],
  fields: {
    sheet: { kind: "text", label: "Sheet number", max: 8, word: "Small heading" },
    heading: { kind: "text", label: "Heading", max: 60 },
    caption: {
      kind: "text",
      label: "Words under the table",
      max: 260,
    },
    deliverableHead: { kind: "text", label: "First column title", max: 24 },
    coversHead: { kind: "text", label: "Second column title", max: 24 },
    timelineHead: { kind: "text", label: "Third column title", max: 24 },
    rows: {
      kind: "list",
      label: "Services",
      min: 2,
      max: 8,
      itemWord: "Service",
      of: {
        kind: "object",
        label: "Service",
        fields: {
          code: { kind: "text", label: "Sheet number", max: 8, word: "Small heading" },
          name: { kind: "text", label: "Service", max: 60, word: "Service" },
          covers: { kind: "text", label: "What it covers", max: 160, word: "Description" },
          timeline: { kind: "text", label: "Typical timeline", max: 28, word: "Details" },
        },
      },
    },
  },
  variants: [
    {
      name: "default",
      description:
        "A ruled table on a pale sheet with a monospace header row and the timelines in the last column.",
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: {
    entrance: "none",
    reason: "A sample site moves nothing unless the visitor asks.",
  },
  notInPicker: "It belongs only to the sample civil engineering site.",
  example: {
    sheet: "C-1",
    heading: "What you get",
    caption: "Typical timelines, in weeks.",
    deliverableHead: "Deliverable",
    coversHead: "What it covers",
    timelineHead: "Typical timeline",
    rows: [
      {
        code: "C-1",
        name: "Grading plan",
        covers: "Pad, slopes and drainage.",
        timeline: "2 to 3 weeks",
      },
      {
        code: "C-2",
        name: "Drainage report",
        covers: "Flow and sizing.",
        timeline: "1 to 2 weeks",
      },
    ],
  },
});
