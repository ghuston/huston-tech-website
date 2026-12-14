import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessBoardDefinition = defineBlock({
  type: "fitness-board",
  title: "Strength studio class board",
  description: "The week's class times as a real table (days across, times down) drawn as a whiteboard, with a color-and-shape key above it. Each class type has its own plate color and shape as well as its name; today's column is marked once the page has loaded. It scrolls sideways in a labelled region on a phone.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    legendLabel: { kind: "text", label: "Words above the key", max: 80 },
    legend: {
      kind: "list",
      label: "Key, in this order: Foundations, Squat, Press and Hinge and Pull, Full body",
      min: 4,
      max: 4,
      of: { kind: "object", label: "Class type", fields: { text: { kind: "text", label: "Name in the key", max: 24 } } },
    },
    caption: { kind: "text", label: "Table caption (read aloud, shown above the table)", max: 120 },
    hint: { kind: "text", label: "Hint for small screens", max: 60 },
    timeHeader: { kind: "text", label: "Heading of the time column", max: 20 },
    days: { kind: "list", label: "Day columns", min: 2, max: 7, of: { kind: "object", label: "Day", fields: { text: { kind: "text", label: "Day", max: 12 } } } },
    rows: {
      kind: "list",
      label: "Time rows",
      min: 1,
      max: 8,
      of: {
        kind: "object",
        label: "Time row",
        fields: {
          time: { kind: "text", label: "Start time", max: 12 },
          cells: { kind: "list", label: "Class for each day, in the order of the day columns", min: 2, max: 7, of: { kind: "object", label: "Class", fields: { text: { kind: "text", label: "Class", max: 18 } } } },
        },
      },
    },
    note: { kind: "text", label: "Words under the table", max: 200 },
  },
  variants: [{ name: "default", description: "A charcoal-framed whiteboard with a marker tray; plate-colored class tiles; the Foundations tiles are circled in orange." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "The board plays its own one-time moment in the demo stylesheet." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    heading: "This week's classes",
    legendLabel: "Each class type has its own color and shape.",
    legend: [{ text: "Foundations" }, { text: "Squat" }, { text: "Press, Hinge, Pull" }, { text: "Full body" }],
    caption: "Class times, Monday to Saturday",
    hint: "Swipe sideways for the rest of the week",
    timeHeader: "Time",
    days: [{ text: "Mon" }, { text: "Tue" }],
    rows: [{ time: "6:00 am", cells: [{ text: "Foundations" }, { text: "Squat" }] }],
    note: "Sundays we are closed.",
  },
});
