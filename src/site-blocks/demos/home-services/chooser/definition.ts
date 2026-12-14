import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesChooserDefinition = defineBlock({
  type: "home-services-chooser",
  title: "Home services cost chooser",
  description: "What things cost, as one chooser. Three choices (floors, kitchens, baths) sit above one large photo with its words and table of typical price ranges. Picking a choice swaps the photo and the prices in place; it works without a script and with the arrow keys. All three panels are always in the page.",
  source: "site",
  fields: {
    eyebrow: { kind: "text", label: "Small label", max: 40 },
    heading: { kind: "text", label: "Heading", max: 80 },
    text: { kind: "text", label: "Words under the heading", max: 420 },
    legend: { kind: "text", label: "Question above the choices", max: 80 },
    panels: {
      kind: "list",
      label: "Choices",
      min: 3,
      max: 3,
      of: {
        kind: "object",
        label: "Choice",
        fields: {
          label: { kind: "text", label: "Name of the work", max: 20 },
          blurb: { kind: "text", label: "One line about the work", max: 110 },
          text: { kind: "text", label: "Words about how it is priced", max: 300 },
          rowsHeading: { kind: "text", label: "Table label", max: 60 },
          rows: {
            kind: "list",
            label: "Price ranges",
            min: 2,
            max: 6,
            of: {
              kind: "object",
              label: "Range",
              fields: {
                item: { kind: "text", label: "What it is", max: 70 },
                range: { kind: "text", label: "Typical range", max: 40 },
                time: { kind: "text", label: "Typical time", max: 40 },
              },
            },
          },
          footnote: { kind: "text", label: "Line under the table", max: 220 },
          action: { kind: "action", label: "Estimate link", labelMax: 40 },
          image: { kind: "image", label: "Photo", shape: "4:3", required: false },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Three large choices with a sliding marker, then a photo beside the words and prices; stacked on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site plays its own CSS motion; the swap runs only when the visitor chooses." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    eyebrow: "What things cost",
    heading: "Typical ranges first.",
    text: "Your exact number comes in writing.",
    legend: "What are you planning?",
    panels: [
      { label: "Floors", blurb: "Wood, vinyl plank and tile.", text: "Priced by the square foot, installed.", rowsHeading: "Typical ranges", rows: [{ item: "Vinyl plank", range: "$5 to $9 per sq ft", time: "2 to 3 days" }, { item: "Hardwood", range: "$9 to $16 per sq ft", time: "3 to 5 days" }], footnote: "Your written quote has your exact numbers.", action: { label: "Get a floor quote", href: "/demos/home-services#estimate" } },
      { label: "Kitchens", blurb: "New cabinets and counters.", text: "Priced by the job.", rowsHeading: "Typical ranges", rows: [{ item: "Refresh", range: "$15,000 to $35,000", time: "2 to 4 weeks" }, { item: "Full remodel", range: "$90,000 to $150,000", time: "10 to 16 weeks" }], footnote: "Permits are on your quote.", action: { label: "Get a kitchen quote", href: "/demos/home-services#estimate" } },
      { label: "Baths", blurb: "Showers, tubs and vanities.", text: "Priced by the job too.", rowsHeading: "Typical ranges", rows: [{ item: "Tub to shower", range: "$8,000 to $16,000", time: "1 to 2 weeks" }, { item: "Primary bath", range: "$30,000 to $60,000", time: "4 to 8 weeks" }], footnote: "We write up any hidden damage first.", action: { label: "Get a bath quote", href: "/demos/home-services#estimate" } },
    ],
  },
});
