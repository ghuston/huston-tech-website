import { defineBlock } from "../../blocks/schema.ts";

export const appsSetupDefinition = defineBlock({
  type: "apps-setup",
  buttons: "row",
  title: "What I set up",
  description: "A heading and a sentence on the left, and on the right the things set up for the owner, each with a small heading and a line, separated by fading lines.",
  source: "site",
  serves: ["services"],
  fields: {
    heading: { kind: "text", label: "Heading", max: 60 },
    intro: { kind: "text", label: "Sentence under the heading", max: 300 },
    items: {
      kind: "list",
      label: "Things set up",
      itemWord: "Service",
      min: 1,
      max: 6,
      of: {
        kind: "object",
        label: "Item",
        fields: {
          title: { kind: "text", label: "Small heading", max: 60 },
          body: { kind: "text", label: "One or two sentences", max: 400, format: "paragraph" },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Heading and sentence beside the list on wide screens; stacked on a phone." }],
  placement: { position: "any", maxPerPage: 2, rhythm: "compact", plainWrapper: true },
  motion: { entrance: "none", reason: "Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none." },
  example: {
    heading: "What I set up",
    intro: "One sentence on where the work happens and what the owner can expect.",
    items: [
      { title: "A tool that fits how you sell", body: "What it is, in one or two plain sentences." },
      { title: "A second tool", body: "What it does for the owner, in a sentence." },
    ],
  },
});
