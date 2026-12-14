import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesGalleryDefinition = defineBlock({
  type: "home-services-gallery",
  title: "Home services detail mosaic",
  description: "A close-up mosaic of four photographed details (hardware, tile, a floor, a vanity), each with a short caption tag, in an uneven grid of different sizes.",
  source: "site",
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    items: {
      kind: "list",
      label: "Details",
      min: 4,
      max: 4,
      of: {
        kind: "object",
        label: "Detail",
        fields: {
          caption: { kind: "text", label: "Caption", max: 50 },
          image: { kind: "image", label: "Photo", shape: "1:1", required: false },
        },
      },
    },
  },
  variants: [{ name: "default", description: "One tall photo, two small ones and a wide one in a grid; two by two on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A sample site plays its own CSS motion." },
  notInPicker: "It belongs only to the sample home services site.",
  example: {
    heading: "A closer look",
    items: [
      { caption: "Brass pulls" },
      { caption: "Herringbone tile" },
      { caption: "Sanded oak" },
      { caption: "A round mirror" },
    ],
  },
});
