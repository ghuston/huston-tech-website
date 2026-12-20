import { defineBlock } from "../../../../blocks/schema.ts";

export const engineeringServicesDefinition = defineBlock({
  type: "engineering-services",
  title: "Civil engineering deliverables",
  description:
    "A real table of what the sample engineer delivers: each deliverable with a sheet code, what it covers and a typical timeline in weeks. It stays a table on a phone.",
  source: "site",
  fields: {
    sheet: { kind: "text", label: "Sheet code", max: 8 },
    heading: { kind: "text", label: "Heading", max: 60 },
    caption: {
      kind: "text",
      label: "Table caption (what the timelines mean)",
      max: 260,
    },
    deliverableHead: { kind: "text", label: "First column title", max: 24 },
    coversHead: { kind: "text", label: "Second column title", max: 24 },
    timelineHead: { kind: "text", label: "Third column title", max: 24 },
    rows: {
      kind: "list",
      label: "Deliverables",
      min: 2,
      max: 8,
      of: {
        kind: "object",
        label: "Deliverable",
        fields: {
          code: { kind: "text", label: "Sheet code", max: 8 },
          name: { kind: "text", label: "Deliverable", max: 60 },
          covers: { kind: "text", label: "What it covers", max: 160 },
          timeline: { kind: "text", label: "Typical timeline", max: 28 },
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
