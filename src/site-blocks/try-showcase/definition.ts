import { defineBlock } from "../../blocks/schema.ts";

export const tryShowcaseDefinition = defineBlock({
  type: "try-showcase",
  title: "A film of the editing demo",
  description:
    "A short silent film of the try-it demo on a phone, in a phone frame, with its steps as a numbered list under the heading. The film starts only when the visitor presses Play; with reduced motion it is four still pictures instead.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    line: { kind: "text", label: "A line or two under the heading", max: 220 },
    stepsLabel: { kind: "text", label: "Name of the list of steps, for screen readers", max: 60, editInPlace: false },
    steps: {
      kind: "list",
      label: "The four steps of the film",
      min: 4,
      max: 4,
      of: {
        kind: "object",
        label: "Step",
        fields: {
          text: { kind: "text", label: "What happens in this step", max: 140 },
          alt: { kind: "text", label: "What the still picture of this step shows (alt text)", max: 160, editInPlace: false },
        },
      },
    },
    filmLabel: { kind: "text", label: "Name of the film, for screen readers", max: 80, editInPlace: false },
    posterAlt: { kind: "text", label: "What the picture before Play shows (alt text)", max: 160, editInPlace: false },
    playLabel: { kind: "text", label: "Play button words", max: 30, editInPlace: false },
    pauseLabel: { kind: "text", label: "Pause button words", max: 30, editInPlace: false },
    tryLink: {
      kind: "action",
      label: "Link under the steps",
      labelMax: 40,
      required: false,
      help: "Optional. Opens the page in try-it mode (an address ending in ?try-it). It shows only in a build that carries try-it mode (site.config.ts editor.editMode.tryIt).",
    },
  },
  variants: [{ name: "default", description: "Words and steps on the left, the phone with the film on the right (stacked on phones)." }],
  notInPicker: "It shows one fixed recording of this site's own demo, which Huston Logic films again when the demo changes.",
  placement: { position: "any", maxPerPage: 1, rhythm: "showcase" },
  motion: { entrance: "none", reason: "The film is the section's one moment (STYLE-GUIDE §9.4) and starts only when the visitor presses Play." },
  example: {
    heading: "A heading about the demo",
    line: "One or two plain sentences about what the film shows.",
    stepsLabel: "The steps in the film",
    steps: [
      { text: "First thing that happens.", alt: "What the first still picture shows" },
      { text: "Second thing that happens.", alt: "What the second still picture shows" },
      { text: "Third thing that happens.", alt: "What the third still picture shows" },
      { text: "Fourth thing that happens.", alt: "What the fourth still picture shows" },
    ],
    filmLabel: "A film of the demo",
    posterAlt: "What the picture before Play shows",
    playLabel: "Play the film",
    pauseLabel: "Pause the film",
    tryLink: { label: "Try it yourself →", href: "/?try-it" },
  },
});
