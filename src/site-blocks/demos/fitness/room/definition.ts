import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessRoomDefinition = defineBlock({
  type: "fitness-room",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio room photos",
  description: "Photo slots of the room, in this order: the racks, the chalk, the stacked plates (designed placeholders until photos are set), each with a short caption.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    photos: {
      kind: "list",
      label: "Photos",
      min: 3,
      max: 6,
      itemWord: "Photo",
      of: {
        kind: "object",
        label: "Photo",
        fields: {
          image: { kind: "image", label: "Photo", shape: "4:5", required: false },
          caption: { kind: "text", label: "Caption", max: 80 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Tall photos in a hard-edged grid on a wide screen, stacked on a phone." }],
  serves: ["gallery"],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    heading: "The room",
    photos: [{ caption: "Four racks." }, { caption: "Chalk." }, { caption: "Plates." }],
  },
});
