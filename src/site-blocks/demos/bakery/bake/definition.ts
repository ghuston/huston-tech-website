import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryBakeDefinition = defineBlock({
  type: "bakery-bake",
  title: "Bakery today's bake",
  description: "Today's bake as a kitchen ticket rail: a steel rail with a paper ticket clipped to it for each bake, with its amount and oven time. After the page loads, tickets whose oven time has passed (by the visitor's clock) get an \"Out of the oven\" stamp. On a phone the rail scrolls sideways in a labelled region.",
  source: "site",
  fixedAnchor: "bake",
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    hint: { kind: "text", label: "Words shown on a phone", max: 60 },
    railLabel: { kind: "text", label: "Words read aloud for the tickets", max: 80, editInPlace: false },
    laterLabel: { kind: "text", label: "Words before the oven time", max: 16, editInPlace: false },
    outLabel: { kind: "text", label: "Words stamped on a finished bake", max: 24, editInPlace: false },
    tickets: {
      kind: "list",
      label: "Bakes, earliest first",
      min: 3,
      max: 12,
      itemWord: "Item",
      of: {
        kind: "object",
        label: "Bake",
        fields: {
          time: { kind: "text", label: "Time out of the oven", max: 10 },
          name: { kind: "text", label: "Title", max: 40 },
          note: { kind: "text", label: "Description", max: 60 },
          amount: { kind: "text", label: "Details", max: 24 },
        },
      },
    },
    note: { kind: "text", label: "Words under the tickets", max: 200 },
  },
  variants: [{ name: "default", description: "A steel rail with paper tickets hung from clips, each tilted a little; the bottom edge is torn. Four to a row on a computer." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "The rail plays its own one-time moment in the demo stylesheet: the tickets drop on and settle." },
  interactive: "The Out of the oven stamps are worked out in the browser from the visitor's clock. Without JavaScript every ticket shows its oven time.",
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    heading: "Today's bake",
    intro: "What comes out of the oven, and when.",
    hint: "Swipe sideways for the rest of the bake",
    railLabel: "Today's bake, one ticket for each bake",
    laterLabel: "Out at",
    outLabel: "Out of the oven",
    tickets: [
      { time: "6:30 am", name: "Morning buns", note: "Orange sugar", amount: "3 trays" },
      { time: "7:30 am", name: "Country rye", note: "Caraway", amount: "24 loaves" },
      { time: "10:30 am", name: "Focaccia", note: "Rosemary", amount: "4 slabs" },
    ],
    note: "Times are when it leaves the oven.",
  },
});
