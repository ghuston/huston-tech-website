// The order form adds up price texts such as "$4.75", which the owner types.

/** A price as cents: the first number in the text ("$1,200" is 120000). Text with no number counts as 0. */
export function priceCents(text: string): number {
  const found = /\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?/.exec(text);
  return found === null ? 0 : Math.round(Number(found[0].replaceAll(",", "")) * 100);
}
