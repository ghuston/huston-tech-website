import { defineBlock } from "../../blocks/schema.ts";

export const tryShowcaseDefinition = defineBlock({
  type: "try-showcase",
  title: "The editing demo videos",
  description:
    "A heading, two short videos of the try-it demo (one on a phone, one on a computer) in one sliding row, a line under them and three steps that each open the demo at the right place. A video starts only when the visitor presses Play; with reduced motion each video is its still pictures instead. The words are in the pictures; their text is the site's showcase script.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    videos: {
      kind: "list",
      label: "The two videos",
      min: 2,
      max: 2,
      of: {
        kind: "object",
        label: "Video",
        fields: {
          which: { kind: "choice", label: "Which video", options: ["phone", "computer"], help: "The recording this entry shows. Huston Logic records them again when the demo changes." },
          videoLabel: { kind: "text", label: "Name of the video, for screen readers", max: 80, editInPlace: false },
          posterAlt: { kind: "text", label: "What the picture before Play shows (alt text)", max: 200, editInPlace: false },
        },
      },
    },
    rowLabel: { kind: "text", label: "Name of the sliding row, for screen readers", max: 60, editInPlace: false },
    stillAlt: { kind: "text", label: "Alt text of each still, with {video}, {n}, {total} and {words}", max: 120, editInPlace: false },
    typedLabel: { kind: "text", label: "Words before what a video types in the text version, with {typed}", max: 40, editInPlace: false },
    line: { kind: "text", label: "One line under both videos", max: 160 },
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
    readLabel: { kind: "text", label: "Words that open the text version of the videos' words", max: 40, editInPlace: false },
  },
  variants: [{ name: "default", description: "The phone video beside the computer video in one sliding row (a swipe row on a phone), the line, then the steps." }],
  notInPicker: "It shows two fixed recordings of this site's own demo, which Huston Logic records again when the demo changes.",
  placement: { position: "any", maxPerPage: 1, rhythm: "showcase" },
  motion: { entrance: "none", reason: "A video is the section's one moment (STYLE-GUIDE §9.4) and starts only when the visitor presses Play." },
  example: {
    heading: "A heading about the demo",
    videos: [
      { which: "phone", videoLabel: "Video: editing a page on a phone", posterAlt: "What the picture before Play shows" },
      { which: "computer", videoLabel: "Video: editing a page on a computer", posterAlt: "What the picture before Play shows" },
    ],
    rowLabel: "The editing demo videos",
    stillAlt: "{video}, beat {n} of {total}: {words}",
    typedLabel: "Typed: {typed}",
    line: "One line under both videos.",
    tryHeading: "Try it yourself:",
    steps: [{ link: { label: "First step to try.", href: "/?try-it=headline" } }, { link: { label: "Second step to try.", href: "/?try-it=style" } }, { link: { label: "Third step to try.", href: "/?try-it=sample" } }],
    readLabel: "Read what happens",
  },
});
