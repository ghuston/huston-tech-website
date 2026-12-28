import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryPeopleDefinition = defineBlock({
  type: "bakery-people",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Bakery who bakes",
  description: "Who is behind the counter: a wide photo of flour on the bench, a short paragraph and the two bakers shown by their initials in round stamps (never a face).",
  source: "site",
  serves: ["team"],
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    body: { kind: "text", label: "Paragraph", max: 420 },
    people: {
      kind: "list",
      label: "People",
      min: 1,
      max: 3,
      itemWord: "Team member",
      of: {
        kind: "object",
        label: "Team member",
        fields: {
          initials: { kind: "text", label: "Initials", max: 6 },
          role: { kind: "text", label: "Role", max: 80 },
        },
      },
    },
    image: { kind: "image", label: "Photo of flour and dough on the bench", shape: "16:9", required: false },
  },
  variants: [{ name: "default", description: "The wide photo on the left and the words on the right; initials in round stamps. They stack on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    heading: "Who bakes",
    body: "Two of us run the place.",
    people: [{ initials: "J. O.", role: "Bakes the bread and pastry." }],
  },
});
