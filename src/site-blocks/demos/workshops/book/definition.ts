import { defineBlock } from "../../../../blocks/schema.ts";
import { bookContent } from "./content.ts";
import { bookFields } from "./fields.ts";

export const workshopsBookDefinition = defineBlock({
  type: "workshops-book",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Print workshop booking",
  description: "The page's working center: the visitor picks a class, a day and a time (the next two weeks, made-up seats), a party size with the price worked out, then gives a name and email, reviews, and gets a printed confirmation ticket. A gift certificate made in the same tab can be applied at the review. Nothing is charged and nothing is sent.",
  source: "site",
  fixedAnchor: "book-a-class",
  fields: bookFields,
  variants: [{ name: "default", description: "A white sheet with a progress list, one step at a time, and a running summary: beside the steps on a computer, a bar at the bottom of the screen on a phone." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "A step slides in by 12 px when the visitor moves on, and the confirmation ticket's pink layer settles into register once." },
  interactive: "The booking steps run in the browser with JavaScript. Without it the section lists the classes, times and the phone number.",
  notInPicker: "It belongs only to the sample print studio site.",
  example: bookContent,
});
