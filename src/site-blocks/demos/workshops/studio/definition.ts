import { defineBlock } from "../../../../blocks/schema.ts";

export const workshopsStudioDefinition = defineBlock({
  type: "workshops-studio",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Print studio: the room and the people",
  description: "The studio: a wide photo of the room, a few lines about it, the two printers who teach shown as initials blocks (never faces), and two practical notes (what to wear, ages).",
  source: "site",
  serves: ["team"],
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 260 },
    image: { kind: "image", label: "Photo of the room", shape: "16:9", required: false },
    teachersHeading: { kind: "text", label: "Heading over the teachers", max: 40 },
    teachers: {
      kind: "list",
      label: "Teachers",
      min: 1,
      max: 3,
      itemWord: "Team member",
      of: {
        kind: "object",
        label: "Team member",
        fields: {
          initials: { kind: "text", label: "Initials", max: 8 },
          role: { kind: "text", label: "Role", max: 60 },
          about: { kind: "text", label: "Bio", max: 200 },
        },
      },
    },
    notes: {
      kind: "list",
      label: "Good to know",
      min: 1,
      max: 3,
      of: {
        kind: "object",
        label: "Note",
        fields: {
          title: { kind: "text", label: "Title", max: 40 },
          text: { kind: "text", label: "Words", max: 220 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "A deep-blue band: the room photo framed with a pink offset, the teachers as pink initials blocks, the notes in two columns." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample print studio site.",
  example: {
    heading: "The studio",
    intro: "A bright room with a big table.",
    teachersHeading: "Who teaches",
    teachers: [{ initials: "A. B.", role: "Teaches printing", about: "Likes ink." }],
    notes: [{ title: "What to wear", text: "Clothes that can get ink on them." }],
  },
});
