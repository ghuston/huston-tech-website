import { defineBlock } from "../../blocks/schema.ts";

export const homeDoorsDefinition = defineBlock({
  type: "home-doors",
  title: "The two doors",
  description: "Two ways to start, one card each, taken from the site's two offers. \"Say hello\" in the menu lands here.",
  source: "site",
  fields: {
    label: { kind: "text", label: "Name of the band, for screen readers", max: 60, editInPlace: false, help: "The band has no visible heading; each door's own title carries the structure." },
    tryLink: {
      kind: "action",
      label: "Link under the doors",
      labelMax: 40,
      required: false,
      help: "Optional. On this site it opens the page in try-it mode (an address ending in ?try-it), so a visitor can try editing it. It shows only in a build that carries try-it mode (site.config.ts editor.editMode.tryIt), so the live site has no dead link while try-it is off.",
    },
  },
  variants: [{ name: "default", description: "Two doors side by side (stacked on phones); each swings open on hover or focus." }],
  notInPicker: "It shows your two offers, which are set for the whole site, and the menu's Say hello link leads to it on Home.",
  placement: { position: "any", maxPerPage: 1, rhythm: "doors" },
  motion: { entrance: "none", reason: "Keeps this site's own door swing and one-moment-per-section motion (STYLE-GUIDE §9.4)." },
  fixedAnchor: "hello",
  example: { label: "Two ways to start", tryLink: { label: "Try editing this site →", href: "/?try-it" } },
});
