import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesHeroDefinition = defineBlock({
  type: "home-services-hero",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services hero",
  description: "The top of the page: the headline, a short promise, the one button and a large photo of a finished kitchen that settles into place when the page loads.",
  source: "site",
  fields: {
    title: { kind: "text", label: "Headline", max: 110 },
    intro: { kind: "text", label: "Words under the headline", max: 300 },
    action: { kind: "action", label: "Button", labelMax: 40, required: false },
    note: { kind: "text", label: "Words by the button", max: 120 },
    image: { kind: "image", phoneCopy: true, label: "Photo of a kitchen", shape: "3:2", required: false },
  },
  variants: [{ name: "default", description: "Words on the left and a large rounded photo on the right; stacked on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site plays its own load animation in CSS." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    title: "New floors, kitchens and baths, quoted in writing before we start.",
    intro: "A local showroom with a crew of our own.",
    action: { label: "Book a free in-home estimate", href: "/demos/home-services#estimate" },
    note: "Free, at your home, no obligation.",
  },
});
