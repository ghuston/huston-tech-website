import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesHeroDefinition = defineBlock({
  type: "home-services-hero",
  title: "Home services hero chooser",
  description: "The top of the page: the headline, a short promise, the one button and a chooser of three large photo cards (floors, kitchens, baths). Each card is a plain link that jumps to its own section lower on the page. No script.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 110 },
    intro: { kind: "text", label: "Words under the headline", max: 300 },
    action: { kind: "action", label: "Estimate button", labelMax: 40 },
    note: { kind: "text", label: "Small line by the button", max: 120 },
    chooserHeading: { kind: "text", label: "Words above the three cards", max: 60 },
    choices: {
      kind: "list",
      label: "Cards",
      min: 3,
      max: 3,
      of: {
        kind: "object",
        label: "Card",
        fields: {
          label: { kind: "text", label: "Name of the work", max: 20 },
          text: { kind: "text", label: "One line", max: 110 },
          more: { kind: "text", label: "Link words", max: 40 },
          href: { kind: "link", label: "Where it jumps to" },
          image: { kind: "image", label: "Photo", shape: "3:2", required: false },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Headline and button on cream, then three big rounded photo cards that stack on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    title: "New floors, kitchens and baths, quoted in writing before we start.",
    intro: "A local showroom with a crew of our own.",
    action: { label: "Book a free in-home estimate", href: "/demos/home-services#estimate" },
    note: "Free, at your home, no obligation.",
    chooserHeading: "What are you planning?",
    choices: [
      { label: "Floors", text: "Wood, vinyl plank and tile.", more: "See floor costs", href: "/demos/home-services#floors" },
      { label: "Kitchens", text: "New cabinets, counters and layouts.", more: "See kitchen costs", href: "/demos/home-services#kitchens" },
      { label: "Baths", text: "Showers, tubs and vanities.", more: "See bath costs", href: "/demos/home-services#baths" },
    ],
  },
});
