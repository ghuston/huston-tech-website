import { defineBlock } from "../../blocks/schema.ts";

export const homeHeroDefinition = defineBlock({
  type: "home-hero",
  title: "The top of Home",
  description: "The home page's first screen: a small line, the two-voice headline, a short pitch, the price line, the main button with a link beside it, a small credit, and a drawn picture of the editor at work on a stand-in shop.",
  source: "site",
  fields: {
    eyebrow: { kind: "text", label: "Small line above the headline", max: 80 },
    line1: { kind: "text", label: "Headline, line 1 (first voice)", max: 60 },
    line2: { kind: "text", label: "Headline, line 2 (second voice)", max: 60 },
    subhead: { kind: "text", label: "Pitch under the headline", max: 240 },
    priceLine: { kind: "text", label: "Price line", max: 100 },
    cta: { kind: "action", label: "Main button", labelMax: 40, help: "Opens the page in try-it mode. In a build without try-it mode, the link beside it becomes the main button." },
    link: { kind: "action", label: "Link beside the button", labelMax: 60, help: "@booking is the site's booking link. Without try-it mode this is the main button and nothing sits beside it." },
    credit: { kind: "text", label: "Small credit", max: 60 },
    picture: {
      kind: "object",
      label: "The picture of the editor at work",
      // The picture is drawn and hidden from assistive technology, with one name; its words are part of the drawing, so
      // Edit mode never offers them (a tappable word would be focusable inside a hidden region).
      help: "All words in it are invented stand-ins for a made-up shop; never a real business.",
      fields: {
        ariaLabel: { kind: "text", label: "What the picture shows, for screen readers", max: 300, editInPlace: false },
        shop: { kind: "text", label: "The stand-in shop's name", max: 30, editInPlace: false },
        shopHeadline: { kind: "text", label: "The shop's headline, before the edit", max: 60, editInPlace: false },
        tapLabel: { kind: "text", label: "Label on the tapped headline", max: 20, editInPlace: false },
        tiles: {
          kind: "list",
          label: "Tiles on the editor's sheet",
          min: 3,
          max: 3,
          of: { kind: "object", label: "Tile", fields: { label: { kind: "text", label: "Tile name", max: 20, editInPlace: false } } },
        },
        typed: { kind: "text", label: "The typed line", max: 60, editInPlace: false },
        chipFigure: { kind: "text", label: "Chip, first line", max: 30, editInPlace: false },
        chipText: { kind: "text", label: "Chip, second line", max: 40, editInPlace: false },
      },
    },
  },
  variants: [{ name: "default", description: "Words on the left, the picture on the right (below the words on phones), with the logo's ring behind the picture." }],
  placement: { position: "first", maxPerPage: 1, rhythm: "flush" },
  motion: { entrance: "none", reason: "Keeps this site's own load moment (STYLE-GUIDE §5, §9): the tap, the sheet, the typed line and the chip appear in order once, CSS only; the first block never waits on scroll." },
  example: {
    eyebrow: "A short line that sets the scene.",
    line1: "A first line in the heading voice",
    line2: "and a second in the other.",
    subhead: "Two sentences that say what you build and how it works for the client.",
    priceLine: "One line about what it costs.",
    cta: { label: "Try editing this site →", href: "/?try-it" },
    link: { label: "Book a free 20-minute call →", href: "@booking" },
    credit: "Your names here",
    picture: {
      ariaLabel: "A shop's page with its headline tapped, the editor's sheet open and a new line typed in, then a chip that says it was checked.",
      shop: "Corner Loaf",
      shopHeadline: "Fresh bread, baked at dawn",
      tapLabel: "Tap",
      tiles: [{ label: "Text" }, { label: "Image" }, { label: "Style" }],
      typed: "Open Saturdays now, 8 to 2",
      chipFigure: "Checked",
      chipText: "Then it's live",
    },
  },
});
