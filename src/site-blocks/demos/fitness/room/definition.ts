import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessRoomDefinition = defineBlock({
  type: "fitness-room",
  title: "Strength studio room photos",
  description: "Three photo slots of the room: the racks, the plates and chalk, and the empty floor in morning light (designed placeholders until photos are set), each with a short caption.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    racksImage: { kind: "image", label: "Photo: the racks", shape: "4:5", required: false },
    racksCaption: { kind: "text", label: "Caption for the racks", max: 80 },
    platesImage: { kind: "image", label: "Photo: plates and chalk", shape: "4:5", required: false },
    platesCaption: { kind: "text", label: "Caption for the plates", max: 80 },
    floorImage: { kind: "image", label: "Photo: the empty floor in morning light", shape: "4:5", required: false },
    floorCaption: { kind: "text", label: "Caption for the floor", max: 80 },
  },
  variants: [{ name: "default", description: "Three tall photos side by side on a wide screen, stacked on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    heading: "The room",
    racksCaption: "Four racks.",
    platesCaption: "Plates and chalk.",
    floorCaption: "The floor before class.",
  },
});
