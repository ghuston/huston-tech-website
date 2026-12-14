import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesRoomDefinition = defineBlock({
  type: "home-services-room",
  title: "Home services cost card",
  description: "One kind of work (floors, kitchens or baths) as a large rounded card: a photo, a heading, a line of words, and a table of typical price ranges with how long each takes. The variant chooses the placeholder picture. Its anchor is what the hero chooser jumps to.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 40 },
    text: { kind: "text", label: "Words under the heading", max: 300 },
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
    image: { kind: "image", label: "Photo", shape: "3:2", required: false },
  },
  variants: [
    { name: "floors", description: "Oak planks in a sunny living room." },
    { name: "kitchens", description: "A green island kitchen under pendant lights." },
    { name: "baths", description: "A walk-in shower with a glass panel." },
  ],
  placement: { position: "any", maxPerPage: 3, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    heading: "Floors",
    text: "Priced by the square foot, installed.",
    rowsHeading: "Typical ranges",
    rows: [
      { item: "Vinyl plank", range: "$5 to $9 per sq ft", time: "2 to 3 days" },
      { item: "Hardwood", range: "$9 to $16 per sq ft", time: "3 to 5 days" },
    ],
    footnote: "Your written quote has your exact numbers.",
    action: { label: "Get a floor quote", href: "/demos/home-services#estimate" },
  },
});
