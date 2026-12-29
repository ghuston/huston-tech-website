import { defineBlock } from "../../../../blocks/schema.ts";

export const fitnessHeaderDefinition = defineBlock({
  type: "fitness-header",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Strength studio header",
  description: "The sample studio's header: the name set in heavy type, the city and one link to the free first session. There is no menu; the page is one long sheet.",
  source: "site",
  fields: {
    place: { kind: "text", label: "Words under the name", max: 60 },
    action: { kind: "action", label: "Booking button", labelMax: 40, required: false },
  },
  variants: [{ name: "default", description: "Name in heavy type on charcoal with a hot orange bar, the booking link on the right." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "top" },
  motion: { entrance: "none", reason: "A sample site moves nothing unless the visitor asks." },
  notInPicker: "It belongs only to the sample strength studio site.",
  example: {
    place: "Small-group strength, Costa Mesa",
    action: { label: "Book a free first session", href: "/demos/fitness#first-session" },
  },
});
