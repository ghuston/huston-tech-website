import { defineBlock } from "../../../../blocks/schema.ts";
import { giftContent } from "./content.ts";
import { giftFields } from "./fields.ts";

export const workshopsGiftDefinition = defineBlock({
  type: "workshops-gift",
  buttons: { none: "A sample site's section, drawn in that business's own design with its own buttons." },
  title: "Print workshop gift certificates",
  description: "The second working flow: an amount (three chips or another amount from $25 to $300), to, from, a message of up to 140 characters, print or email on a date, a live preview of the printed certificate in two inks, a review, and a confirmation with a demo code that works in the booking section in the same tab. Nothing is charged and nothing is sent.",
  source: "site",
  fixedAnchor: "gift-certificates",
  fields: giftFields,
  variants: [{ name: "default", description: "The form on one side and the certificate preview on the other (stacked on a phone), on pink stock." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "flush", demo: "main" },
  motion: { entrance: "none", reason: "The sections only move when the visitor moves between steps; the certificate settles into register once." },
  interactive: "The certificate form runs in the browser with JavaScript. Without it the section shows its heading and the phone number.",
  notInPicker: "It belongs only to the sample print studio site.",
  example: giftContent,
});
