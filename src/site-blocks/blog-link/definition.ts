import { defineBlock } from "../../blocks/schema.ts";

export const blogLinkDefinition = defineBlock({
  type: "blog-link",
  title: "Link to the blog",
  description: "One link, set right under a list of the newest posts, to the page that holds all of them.",
  source: "site",
  fields: {
    label: { kind: "text", label: "Link text", max: 40 },
    href: { kind: "text", label: "Link address", max: 80, editInPlace: false, help: "Written as /blog." },
  },
  variants: [{ name: "default", description: "A text link with an arrow, left-aligned, close under the section above it." }],
  notInPicker: "It belongs under the list of newest posts on Home.",
  placement: { position: "any", maxPerPage: 1, rhythm: "tail" },
  motion: { entrance: "none", reason: "A single link; no motion." },
  example: { label: "Read the blog →", href: "/blog" },
});
