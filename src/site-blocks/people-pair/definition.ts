import { defineBlock } from "../../blocks/schema.ts";

export const peoplePairDefinition = defineBlock({
  type: "people-pair",
  buttons: "row",
  title: "Who does what",
  description: "A heading and one to four people side by side, each with a photo, a name, a title and a few words about what they do.",
  source: "site",
  serves: ["team"],
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    people: {
      kind: "list",
      label: "People",
      itemWord: "Team member",
      min: 1,
      max: 4,
      of: {
        kind: "object",
        label: "Person",
        fields: {
          photo: { kind: "image", shape: "4:5", label: "Photo", help: "A portrait, cropped to 4:5." },
          name: { kind: "text", label: "Name", max: 80 },
          title: { kind: "text", label: "Title", word: "Role", max: 80, help: "It may wrap onto a second line." },
          body: { kind: "text", label: "A few words", word: "About", max: 400, format: "paragraph" },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Two people side by side on wide screens (up to four across), stacked on a phone; photo above name, title and words." }],
  placement: { position: "any", maxPerPage: 2, rhythm: "compact", plainWrapper: true },
  motion: { entrance: "none", reason: "Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none." },
  example: {
    heading: "Who does what",
    people: [
      {
        photo: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" },
        name: "First person",
        title: "Founder and builder",
        body: "A few words about what this person does and how they work with clients.",
      },
      {
        photo: { src: "/images/examples/window-light.jpg", alt: "Abstract still life: a round stool and a plant pot beneath a bright window" },
        name: "Second person",
        title: "Designer and checker",
        body: "A few words about the other half of the business and what they take care of.",
      },
    ],
  },
});
