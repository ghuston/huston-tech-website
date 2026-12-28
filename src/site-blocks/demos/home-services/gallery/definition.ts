import { defineBlock } from "../../../../blocks/schema.ts";

export const homeServicesGalleryDefinition = defineBlock({
  type: "home-services-gallery",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Home services detail mosaic",
  description: "A close-up mosaic of photographed details, four to start (hardware, tile, a floor, a vanity), each with a short caption tag, in an uneven grid of different sizes.",
  source: "site",
  serves: ["gallery"],
  fields: {
    heading: { kind: "text", label: "Heading", max: 80 },
    items: {
      kind: "list",
      label: "Photos",
      min: 4,
      max: 6,
      itemWord: "Photo",
      of: {
        kind: "object",
        label: "Photo",
        fields: {
          caption: { kind: "text", label: "Caption", max: 50, word: "Caption" },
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
