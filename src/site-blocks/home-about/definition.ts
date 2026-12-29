import { defineBlock } from "../../blocks/schema.ts";

export const homeAboutDefinition = defineBlock({
  type: "home-about",
  buttons: { none: "It ends with a link of its own." },
  title: "The two of us",
  description: "Portraits side by side, a heading, one paragraph and a link to the About page.",
  source: "site",
  fields: {
    portraits: {
      kind: "list",
      label: "Portraits",
      itemWord: "Photo",
      min: 1,
      max: 4,
      help: "Shown side by side, every second one a little lower.",
      of: { kind: "object", label: "Portrait", fields: { image: { kind: "image", shape: "4:5", label: "Portrait" } } },
    },
    heading: { kind: "text", label: "Heading", max: 60 },
    body: { kind: "text", label: "Paragraph", max: 400 },
    link: {
      kind: "object",
      label: "Link",
      fields: {
        label: { kind: "text", label: "Link text", max: 40 },
        href: { kind: "link", label: "Link" },
      },
    },
  },
  variants: [
    { name: "default", looks: "the photos on the left", onPhone: "they come above the words", description: "The portraits on the left, words on the right (portraits first on phones).", holds: { portraits: { max: 2 } } },
    {
      name: "three-or-four", looks: "room for four photos", onPhone: "they come above the words",
      description: "Three or four portraits, every second one a little lower, with the words beside them on a wide screen and under them on a smaller one.",
      holds: { portraits: { min: 3 } },
    },
  ],
  placement: { position: "any", maxPerPage: 1, rhythm: "teaser", plainWrapper: true },
  motion: { entrance: "none", reason: "No motion here: the first screen holds this page's one moment of the two of us." },
  example: {
    portraits: [
      { image: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" } },
      { image: { src: "/images/examples/vase-and-pears.jpg", alt: "Abstract still life: a pale vase and two pears in soft window light" } },
      { image: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" } },
      { image: { src: "/images/examples/vase-and-pears.jpg", alt: "Abstract still life: a pale vase and two pears in soft window light" } },
    ],
    heading: "Hi, I'm Grant.",
    body: "Two sentences about who I am and why I started the business.",
    link: { label: "More about me →", href: "/about" },
  },
});
