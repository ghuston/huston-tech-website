import { defineBlock } from "../../../../blocks/schema.ts";

export const demoRibbonDefinition = defineBlock({
  type: "demo-ribbon",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Sample-site ribbon",
  description: "The slim band at the very top of a sample site. It says the site is a sample by Huston Logic and that the business is made up, and links to the samples page and, where the demo is on, to editing this page. The name comes from the sample site's own details (src/content/demos/). Every sample site opens with it.",
  source: "site",
  fields: {},
  variants: [{ name: "default", description: "One line on a dark band, wrapping on a phone." }],
  placement: { position: "first", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks; the ribbon is a notice, not a section." },
  notInPicker: "It belongs only to sample sites.",
  example: {},
});
