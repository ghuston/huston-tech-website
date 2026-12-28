import { defineBlock } from "../../blocks/schema.ts";

export const homeDoorsDefinition = defineBlock({
  type: "home-doors",
  buttons: { none: "Each door has its own link already." },
  title: "The two doors",
  description: "Two ways to start, one card each: the offer's name, a line and a button. \"Say hello\" in the menu lands here.",
  source: "site",
  fields: {
    label: { kind: "text", label: "Name of this part, for screen readers", max: 60, editInPlace: false, help: "This part shows no heading of its own." },
    doors: {
      kind: "list",
      label: "Doors",
      itemWord: "Item",
      min: 1,
      max: 4,
      help: "One card each: the offer's name, a line about it and a button. Two side by side (stacked on phones).",
      of: {
        kind: "object",
        label: "Door",
        fields: {
          name: { kind: "text", label: "Offer name", max: 60 },
          line: { kind: "text", label: "Line under the name", max: 260 },
          button: { kind: "text", label: "Button words", word: "Button", max: 40 },
          href: { kind: "text", label: "Button address", max: 80, editInPlace: false, help: "Written as /contact?topic=website, so the contact form knows what it is about." },
        },
      },
    },
    tryLink: {
      kind: "action",
      label: "Link under the doors",
      labelMax: 40,
      required: false,
      help: "Optional. It opens the page so a visitor can try editing it, and shows only while that is turned on.",
    },
  },
  variants: [{ name: "default", description: "Two doors side by side (stacked on phones); each swings open on hover or focus." }],
  notInPicker: "It holds the two offers, and the menu's Say hello link leads to it on Home.",
  placement: { position: "any", maxPerPage: 1, rhythm: "doors" },
  motion: { entrance: "none", reason: "Keeps this site's own door swing and one-moment-per-section motion (STYLE-GUIDE §9.4)." },
  fixedAnchor: "hello",
  example: {
    label: "Two ways to start",
    doors: [
      { name: "A first offer", line: "One line about the offer, in plain words.", button: "Start here →", href: "/contact" },
      { name: "A second offer", line: "One line about the other offer.", button: "See more →", href: "/about" },
    ],
    tryLink: { label: "Try editing this site →", href: "/?try-it" } },
});
