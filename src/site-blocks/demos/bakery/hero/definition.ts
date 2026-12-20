import { defineBlock } from "../../../../blocks/schema.ts";

export const bakeryHeroDefinition = defineBlock({
  type: "bakery-hero",
  title: "Bakery opening",
  description: "The sample bakery's first screen: a big headline, a live open-now line worked out in the browser from the hours table, the week's hours in a sentence, two actions (today's bake and order ahead) and one photo of the pastry case.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 90 },
    intro: { kind: "text", label: "Sentence under the headline", max: 200 },
    openText: { kind: "text", label: "Open-now line; {close} becomes the closing time", max: 60, editInPlace: false },
    closedText: { kind: "text", label: "Closed line; {day} becomes today, tomorrow or a weekday, {time} the opening time", max: 80, editInPlace: false },
    hours: { kind: "text", label: "The hours in a sentence (shown before the page loads and under the open-now line)", max: 140 },
    bakeAction: { kind: "action", label: "First action (today's bake)", labelMax: 30 },
    orderAction: { kind: "action", label: "Second action (order ahead)", labelMax: 30 },
    image: { kind: "image", label: "Photo of the pastry case", shape: "4:3", required: false },
  },
  variants: [{ name: "default", description: "Butter page, the headline in heavy serif type on the left, the photo on a white card tilted a little on the right; they stack on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "The hero plays a short entrance in the demo stylesheet; the open-now line appears after load without movement." },
  interactive: "The open-now line is worked out in the browser from the hours table. Without JavaScript the hours sentence shows instead.",
  notInPicker: "It belongs only to the sample bakery site.",
  example: {
    title: "Fresh bread and pastry, baked every morning.",
    intro: "Rye, morning buns and good coffee.",
    openText: "Open now, until {close}",
    closedText: "Closed now. Opens {day} at {time}",
    hours: "Open every day but Tuesday.",
    bakeAction: { label: "See today's bake", href: "/demos/bakery#bake" },
    orderAction: { label: "Order ahead", href: "/demos/bakery#order" },
  },
});
