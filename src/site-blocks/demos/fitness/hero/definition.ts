import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessHeroDefinition = defineBlock({
  type: "fitness-hero",
  title: "Strength studio opening and schedule",
  description: "The sample studio's opening: a headline, one sentence, the one action, three big numbers, and the week's class times as a real table (days across, times down) that scrolls sideways in a labelled region on a phone.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 100 },
    intro: { kind: "text", label: "Sentence under the headline", max: 200 },
    action: { kind: "action", label: "The one action", labelMax: 40 },
    note: { kind: "text", label: "Words under the action", max: 120 },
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
    scheduleHeading: { kind: "text", label: "Schedule heading", max: 60 },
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
    scheduleNote: { kind: "text", label: "Words under the table", max: 200 },
  },
  variants: [{ name: "default", description: "Charcoal band, heavy headline, orange action; the schedule sits in an off-white panel below." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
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
    scheduleHeading: "This week's classes",
    caption: "Class times, Monday to Saturday",
    hint: "Swipe sideways for the rest of the week",
    timeHeader: "Time",
    days: [{ text: "Mon" }, { text: "Tue" }],
    rows: [{ time: "6:00 am", cells: [{ text: "Foundations" }, { text: "Squat" }] }],
    scheduleNote: "Sundays we are closed.",
  },
});
