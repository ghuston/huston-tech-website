import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryHoursDefinition = defineBlock({
  type: "bakery-hours",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Bakery hours and where to find it",
  description: "A green band with the business's opening hours, a row for each run of days, today's row marked once the page has loaded, and where to find the shop (the city and parking, no street address) with the phone number and email. Other parts of the page read these hours: the open-now line and the order form's pickup days.",
  source: "site",
  serves: ["hours"],
  fixedAnchor: "hours",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    todayLabel: { kind: "text", label: "Word on today's hours", max: 12, editInPlace: false },
    findHeading: { kind: "text", label: "Heading beside the hours", max: 60 },
    findText: { kind: "text", label: "Words about finding you", help: "The city and parking, no street address.", max: 240 },
  },
  variants: [{ name: "default", description: "Grove-green band; the week's hours on the left with today's row lit, the place and phone on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  interactive: "Today's row is marked in the browser from the visitor's clock. Without JavaScript the hours are complete, only without the marker.",
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    heading: "Hours",
    todayLabel: "Today",
    findHeading: "Find us",
    findText: "We're in Fullerton, with parking nearby.",
  },
});
