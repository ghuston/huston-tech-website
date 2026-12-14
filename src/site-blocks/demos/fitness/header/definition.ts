import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessHeaderDefinition = defineBlock({
  type: "fitness-header",
  title: "Strength studio header",
  description: "The sample studio's header: the name set in heavy type, the city and one link to the free first session. There is no menu; the page is one long sheet.",
  source: "site",
  fields: {
    name: { kind: "text", label: "Studio name", max: 40 },
    place: { kind: "text", label: "City line", max: 60 },
    action: { kind: "action", label: "Booking link", labelMax: 40 },
  },
  variants: [{ name: "default", description: "Name in heavy type on charcoal with a hot orange bar, the booking link on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    name: "Example Strength",
    place: "Small-group strength, Costa Mesa",
    action: { label: "Book a free first session", href: "/demos/fitness#first-session" },
  },
});
