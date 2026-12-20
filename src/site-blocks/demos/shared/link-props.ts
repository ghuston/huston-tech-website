/** Attributes for an anchor: an external http(s) address opens in a new tab with the safe rel; anything else gets none. */
export function linkProps(href: string): { target?: "_blank"; rel?: string } {
  return /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
