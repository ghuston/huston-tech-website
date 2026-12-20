import { defineBlock } from "../../blocks/schema.ts";

export const homeSamplesDefinition = defineBlock({
  type: "home-samples",
  title: "Sample sites, short",
  description: "A heading, one line and a link, then a small card for each sample site: its preview picture, its name and what it is. The whole card opens that sample.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    line: { kind: "text", label: "Line under the heading", max: 200 },
    link: { kind: "action", label: "Link to all the samples", labelMax: 40 },
    items: {
      kind: "list",
      label: "Sample sites",
      min: 1,
      max: 6,
      of: {
        kind: "object",
        label: "Sample site",
        fields: {
          name: { kind: "text", label: "Business name", max: 60 },
          trade: { kind: "text", label: "What it is, in a few words", max: 60 },
          alt: { kind: "text", label: "What the preview picture shows, for screen readers", max: 140, editInPlace: false },
          href: { kind: "text", label: "Address of the sample", max: 60, editInPlace: false, help: "Written as /demos/therapy. The preview picture comes from the sample's id (the last part)." },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Cards two across on a phone and three across on a wide screen; each shows the top of the sample's home page." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "section" },
  motion: { entrance: "none", reason: "Quiet on purpose: this section has no motion of its own (STYLE-GUIDE §9.4)." },
  example: {
    heading: "Sample sites, each with its own look.",
    line: "One line about what the samples are.",
    link: { label: "See the sample sites →", href: "/demos" },
    items: [
      { name: "Example Business", trade: "A made-up trade", alt: "Screenshot of the Example Business sample site's home page", href: "/demos/therapy" },
      { name: "Another Business", trade: "Another made-up trade", alt: "Screenshot of the Another Business sample site's home page", href: "/demos/fitness" },
    ],
  },
});
