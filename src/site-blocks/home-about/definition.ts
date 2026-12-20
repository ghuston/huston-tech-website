import { defineBlock } from "../../blocks/schema.ts";

export const homeAboutDefinition = defineBlock({
  type: "home-about",
  title: "The two of us",
  description: "A photo of the two owners, a heading, one paragraph and a link to the About page.",
  source: "site",
  fields: {
    photo: { kind: "image", shape: "3:2", label: "Photo", help: "Cropped to a 3 by 2 box." },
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
  variants: [{ name: "default", description: "Photo on the left, words on the right (stacked on phones)." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "teaser", plainWrapper: true },
  motion: { entrance: "none", reason: "A photo and words at rest; this section has no motion (STYLE-GUIDE §9.4)." },
  example: {
    photo: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" },
    heading: "Hi, we're the two of us.",
    body: "Two sentences about who does what, and why you started the business.",
    link: { label: "More about us →", href: "/about" },
  },
});
