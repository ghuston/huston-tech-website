import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryMenuDefinition = defineBlock({
  type: "bakery-menu",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Bakery menu",
  description: "The sample bakery's menu on one paper card: coffee, pastry, bread and lunch, each item with its price on a dotted leader and a short line where it helps. One column on a phone, two on a computer. Three photos sit above it.",
  source: "site",
  serves: ["priceList"],
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Words under the heading", max: 200 },
    bunImage: { kind: "image", label: "Photo of a morning bun", shape: "1:1", required: false },
    loavesImage: { kind: "image", label: "Photo of rye loaves", shape: "4:5", required: false },
    espressoImage: { kind: "image", label: "Photo of an espresso", shape: "1:1", required: false },
    sections: {
      kind: "list",
      label: "Parts of the menu",
      min: 2,
      max: 6,
      of: {
        kind: "object",
        label: "Part of the menu",
        fields: {
          name: { kind: "text", label: "Name", max: 24 },
          note: { kind: "text", label: "Words about this part", max: 60, required: false },
          items: {
            kind: "list",
            label: "Items",
            min: 1,
            max: 10,
            itemWord: "Item",
            of: {
              kind: "object",
              label: "Item",
              fields: {
                name: { kind: "text", label: "Item", max: 50 },
                price: { kind: "text", label: "Price", max: 8 },
                description: { kind: "text", label: "Description", max: 100, required: false },
              },
            },
          },
        },
      },
    },
    note: { kind: "text", label: "Words under the menu", max: 200 },
  },
  variants: [{ name: "default", description: "A cream paper card with dotted leaders and tabular prices; section names in heavy serif type." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    heading: "The menu",
    intro: "Everything is baked here.",
    sections: [
      { name: "Coffee", items: [{ name: "Drip", price: "$3.25" }, { name: "Latte", price: "$5.25", description: "Whole or oat milk" }] },
      { name: "Bread", note: "Baked every day", items: [{ name: "Country rye", price: "$11" }] },
    ],
    note: "Prices are before tax.",
  },
});
