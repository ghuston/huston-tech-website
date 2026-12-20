import { defineBlock } from "../../blocks/schema.ts";

export const homeHeroDefinition = defineBlock({
  type: "home-hero",
  title: "The top of Home",
  description:
    "The home page's first screen: a small line, the two-voice headline, a short pitch, the price line, the main button with a link beside it, a small credit, and a drawn before and after of one spoken edit (said, after, checked, live).",
  source: "site",
  fields: {
    eyebrow: { kind: "text", label: "Small line above the headline", max: 120 },
    line1: { kind: "text", label: "Headline, line 1 (first voice)", max: 60 },
    line2: { kind: "text", label: "Headline, line 2 (second voice)", max: 60 },
    subhead: { kind: "text", label: "Pitch under the headline", max: 320 },
    priceLine: { kind: "text", label: "Price line", max: 120 },
    tryButton: {
      kind: "action",
      label: "Main button (opens the editor)",
      labelMax: 40,
      help: "Shows only in a build that carries try-it mode. Without it the booking link below becomes the main button.",
    },
    bookLink: { kind: "action", label: "Booking link beside the button", labelMax: 40, help: "@booking is the site's booking link." },
    credit: { kind: "text", label: "Small credit", max: 60 },
    stack: {
      kind: "object",
      label: "The before and after",
      // The picture is aria-hidden and its words are part of the drawing, so Edit mode never offers them in place;
      // a chat edit still changes them.
      help: "All words in the picture are made-up stand-ins for an invented shop; no real business.",
      fields: {
        ariaLabel: { kind: "text", label: "What the picture shows, for screen readers", max: 300, editInPlace: false },
        shop: { kind: "text", label: "Stand-in shop name", max: 30, editInPlace: false },
        before: {
          kind: "object",
          label: "The page before",
          fields: {
            tag: { kind: "text", label: "Label", max: 20, editInPlace: false },
            line: { kind: "text", label: "The hours line", max: 40, editInPlace: false },
          },
        },
        say: {
          kind: "object",
          label: "The spoken change",
          fields: {
            tag: { kind: "text", label: "Label", max: 30, editInPlace: false },
            said: { kind: "text", label: "What is said", max: 100, editInPlace: false },
          },
        },
        after: {
          kind: "object",
          label: "The page after",
          fields: {
            tag: { kind: "text", label: "Label", max: 20, editInPlace: false },
            line: { kind: "text", label: "The hours line", max: 40, editInPlace: false },
          },
        },
        checks: {
          kind: "list",
          label: "The checks",
          min: 1,
          max: 3,
          of: { kind: "object", label: "Check", fields: { text: { kind: "text", label: "Words", max: 40, editInPlace: false } } },
        },
        live: { kind: "text", label: "The live chip", max: 20, editInPlace: false },
      },
    },
  },
  variants: [{ name: "default", description: "Text on the left, the before and after on the right (below it on phones), with a green glow and the logo ring behind it." }],
  placement: { position: "first", maxPerPage: 1, rhythm: "flush" },
  motion: { entrance: "none", reason: "Keeps this site's own headline rise and one load moment (STYLE-GUIDE §5, §9): said, after, checks drawn, live. The first block never waits on scroll." },
  example: {
    eyebrow: "A short line that sets the scene.",
    line1: "A first line in the heading voice",
    line2: "and a second in the other.",
    subhead: "Two sentences that say what you build and how it works for the client.",
    priceLine: "One line about the price.",
    tryButton: { label: "Try editing this site →", href: "/?try-it" },
    bookLink: { label: "Book a free 20-minute call →", href: "@booking" },
    credit: "Your name and your partner's",
    stack: {
      ariaLabel: "A shop's hours line before and after one spoken change, then two checks and a live chip.",
      shop: "Corner Loaf",
      before: { tag: "Before", line: "Open Saturday 8 to 12" },
      say: { tag: "You say", said: "Change Saturday to 9 to 2." },
      after: { tag: "After", line: "Open Saturday 9 to 2" },
      checks: [{ text: "Accessibility checked" }, { text: "Security checked" }],
      live: "Live",
    },
  },
});
