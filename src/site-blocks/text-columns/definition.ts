import { defineBlock } from "../../blocks/schema.ts";

export const textColumnsDefinition = defineBlock({
  type: "text-columns",
  buttons: { none: "Each column has its own links." },
  title: "Short text columns",
  description: "Two or three short parts side by side on wide screens and one under the other on a phone, each with a heading and a paragraph or a numbered list, and optionally a link.",
  source: "site",
  fields: {
    columns: {
      kind: "list",
      label: "Parts",
      itemWord: "Section",
      min: 2,
      max: 3,
      of: {
        kind: "object",
        label: "Part",
        fields: {
          heading: { kind: "text", label: "Heading", max: 60 },
          body: { kind: "text", label: "Paragraph", max: 400, required: false, help: "The step names fill in by themselves." },
          inlineLink: { kind: "action", label: "Link inside the paragraph", labelMax: 60, required: false, help: "Sits right after the paragraph text; anything that follows it goes in 'After the link'." },
          afterLink: { kind: "text", label: "After the link", max: 40, required: false },
          steps: {
            kind: "list",
            label: "Numbered items",
            min: 0,
            max: 6,
            required: false,
            of: {
              kind: "object",
              label: "Item",
              fields: {
                lead: { kind: "text", label: "Bold lead-in", max: 80 },
                rest: { kind: "text", label: "Rest of the item", max: 200 },
              },
            },
          },
          more: { kind: "action", label: "Link under the part", labelMax: 40, required: false },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Parts side by side from a tablet up, stacked on a phone." }],
  placement: { position: "any", maxPerPage: 4, rhythm: "compact", plainWrapper: true },
  motion: { entrance: "none", reason: "Keeps this site's own motion rules (STYLE-GUIDE §9.4); this section has none." },
  example: {
    columns: [
      { heading: "A first short part", body: "One or two sentences that say it plainly." },
      { heading: "A second short part", body: "One or two sentences that say it plainly.", more: { label: "See the about page →", href: "/about" } },
    ],
  },
});
