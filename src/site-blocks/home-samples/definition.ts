import { defineBlock } from "../../blocks/schema.ts";

export const homeSamplesDefinition = defineBlock({
  type: "home-samples",
  title: "Sample sites, short",
  description: "A heading, one line and a link to all the sample sites, with a small picture card for each sample: its page picture, its name and its trade. Each card opens that sample.",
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
          image: { kind: "image", shape: "4:3", label: "Picture of its page", help: "A screenshot of the sample's home page; the top of it shows." },
          href: { kind: "link", label: "Opens" },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Two columns of picture cards on a phone, three on a wide screen." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "section" },
  motion: { entrance: "none", reason: "A quiet list of links; this section has no motion (STYLE-GUIDE §9.4)." },
  example: {
    heading: "A few sample sites, each with its own look.",
    line: "One sentence about what the samples are.",
    link: { label: "See the sample sites →", href: "/demos" },
    items: [
      {
        name: "Example Business",
        trade: "A made-up trade",
        image: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" },
        href: "/demos/therapy",
      },
    ],
  },
});
