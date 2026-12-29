import { defineBlock } from "../../blocks/schema.ts";

export const insightsIndexDefinition = defineBlock({
  type: "insights-index",
  buttons: { none: "It has its own link to ask a question." },
  title: "The article list",
  description: "The article list on Insights: a row of categories once there are articles, and until then one line with a link to ask a question.",
  source: "site",
  fields: {
    categories: {
      kind: "list",
      label: "Categories",
      help: "Shown only once there are articles. The first is the active one.",
      min: 1,
      max: 10,
      of: { kind: "object", label: "Category", fields: { text: { kind: "text", label: "Category", max: 40, editInPlace: false } } },
    },
    emptyText: { kind: "text", label: "Line shown while there are no articles", max: 160 },
    askLink: { kind: "action", label: "Link after that line", labelMax: 40, required: false },
  },
  variants: [{ name: "default", description: "The category row (when there are articles), then the line." }],
  notInPicker: "It lists your articles, which live on the Insights page.",
  placement: { position: "any", maxPerPage: 1, rhythm: "compact", joinsHero: true, onlyOn: "/insights", plainWrapper: true },
  motion: { entrance: "none", reason: "Plain list and text with no motion of its own (STYLE-GUIDE §9.4); it shows at once." },
  example: {
    categories: [{ text: "All" }, { text: "Websites" }],
    emptyText: "Nothing here yet. Got a question you'd like answered?",
    askLink: { label: "Ask me →", href: "/contact" },
  },
});
