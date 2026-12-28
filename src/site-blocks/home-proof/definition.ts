import { defineBlock } from "../../blocks/schema.ts";

export const homeProofDefinition = defineBlock({
  type: "home-proof",
  buttons: { none: "Each teaser is its own link." },
  title: "Client proof",
  description: "A heading with a tag, the client quotes chosen for the home page, a row of survey scores and two case-study teasers with a screenshot each.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    tag: { kind: "text", label: "Tag beside the heading", max: 60 },
    quotesLabel: { kind: "text", label: "Name of the quotes' swipe row, for screen readers", max: 40, editInPlace: false },
    stats: {
      kind: "list",
      label: "Survey scores",
      itemWord: "Item",
      min: 1,
      max: 5,
      of: {
        kind: "object",
        label: "Score",
        fields: {
          value: { kind: "text", label: "Figure", max: 20 },
          label: { kind: "text", label: "What it measures", max: 60 },
        },
      },
    },
    footnote: { kind: "text", label: "Small print", max: 120 },
    teasers: {
      kind: "list",
      label: "Case-study teasers",
      itemWord: "Item",
      min: 1,
      max: 4,
      of: {
        kind: "object",
        label: "Teaser",
        fields: {
          name: { kind: "text", label: "Project", max: 60 },
          body: { kind: "text", label: "One sentence", max: 200 },
          link: { kind: "action", label: "Link", labelMax: 40, help: "Usually a project on Past work, written /past-work#name." },
          image: { kind: "image", shape: "16:9", label: "Screenshot", help: "Shown at its own shape, never cropped." },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Heading and tag, three quotes, score chips, then two teaser cards side by side." }],
  notInPicker: "Its client quotes are the ones chosen for the Home page.",
  placement: { position: "any", maxPerPage: 1, rhythm: "proof" },
  motion: { entrance: "none", reason: "Keeps this site's own one-moment-per-section motion (STYLE-GUIDE §9.4): the score chips pop in once in view." },
  example: {
    heading: "What clients said afterward",
    tag: "Custom systems, 2024 to 2025",
    quotesLabel: "Client quotes",
    stats: [{ value: "3 of 3", label: "met the goals set at kickoff" }],
    footnote: "From client wrap-up surveys. A small sample, I know.",
    teasers: [
      {
        name: "Hideout Fitness",
        body: "An owner dashboard for retention, revenue and profit by coach and client.",
        link: { label: "Read the project →", href: "/past-work#hideout-fitness" },
        image: { src: "/images/examples/vase-and-pears.jpg", alt: "Abstract still life: a pale vase and two pears in soft window light" },
      },
    ],
  },
});
