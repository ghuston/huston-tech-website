import { defineBlock } from "../../blocks/schema.ts";

export const tryShowcaseDefinition = defineBlock({
  type: "try-showcase",
  title: "Two films of the editing demo",
  description:
    "A heading, two short silent films of the try-it demo (one on a phone, one on a computer), a line under them and three steps that each open the demo at the right place. A film starts only when the visitor presses Play; with reduced motion each film is its still pictures with their captions instead.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    films: {
      kind: "list",
      label: "The two films",
      min: 2,
      max: 2,
      of: {
        kind: "object",
        label: "Film",
        fields: {
          which: { kind: "choice", label: "Which film", options: ["phone", "computer"], help: "The recording this entry shows. Huston Logic films them again when the demo changes." },
          label: { kind: "text", label: "Label over the film", max: 40 },
          note: { kind: "text", label: "One line under the film", max: 160, required: false },
          filmLabel: { kind: "text", label: "Name of the film, for screen readers", max: 80, editInPlace: false },
          posterAlt: { kind: "text", label: "What the picture before Play shows (alt text)", max: 200, editInPlace: false },
        },
      },
    },
    line: { kind: "text", label: "One line under both films", max: 160 },
    tryHeading: { kind: "text", label: "Words over the steps", max: 40 },
    steps: {
      kind: "list",
      label: "The steps to try",
      min: 1,
      max: 5,
      of: {
        kind: "object",
        label: "Step",
        fields: {
          link: { kind: "action", label: "Step (a link into the demo)", labelMax: 60, help: "An address like /?try-it=headline, /?try-it=style or /?try-it=sample opens the demo at that screen. It shows as a link only in a build that carries try-it mode (site.config.ts editor.editMode.tryIt); otherwise it is plain words." },
        },
      },
    },
    readLabel: { kind: "text", label: "Words that open the text version of a film's captions", max: 40, editInPlace: false },
  },
  variants: [{ name: "default", description: "The phone film beside the computer film (the phone first when stacked), the line, then the steps." }],
  notInPicker: "It shows two fixed recordings of this site's own demo, which Huston Logic films again when the demo changes.",
  placement: { position: "any", maxPerPage: 1, rhythm: "showcase" },
  motion: { entrance: "none", reason: "A film is the section's one moment (STYLE-GUIDE §9.4) and starts only when the visitor presses Play." },
  example: {
    heading: "A heading about the demo",
    films: [
      { which: "phone", label: "From your phone", note: "One line about the phone film.", filmLabel: "Film: editing a page on a phone", posterAlt: "What the picture before Play shows" },
      { which: "computer", label: "From your computer", filmLabel: "Film: editing a page on a computer", posterAlt: "What the picture before Play shows" },
    ],
    line: "One line under both films.",
    tryHeading: "Try it yourself:",
    steps: [{ link: { label: "First step to try.", href: "/?try-it=headline" } }, { link: { label: "Second step to try.", href: "/?try-it=style" } }, { link: { label: "Third step to try.", href: "/?try-it=sample" } }],
    readLabel: "Read what happens",
  },
});
