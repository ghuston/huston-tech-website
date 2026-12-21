import { siteConfig as base } from "../../site.config.ts";
import { providers } from "./providers.ts";

export const siteConfig = {
  name: base.business.name,
  founder: base.owner.name,
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? base.domain.url).replace(/\/+$/, ""),
  /** The Rev 8 Home meta description (docs/website-rev8.md, B1). Feeds the JSON-LD description. */
  oneLiner: base.business.oneLiner,
  copyrightYear: base.business.copyrightYear,
  /** The About headshot's alt text. */
  headshotAlt: "Grant Huston",
  /** Footer and bios (docs/website-rev8.md, Section A). */
  tagline: base.business.tagline,
  /** Both owners by name (Grant, 2026-12-20: Huston Logic is two people). */
  footerBrandLine: `${base.owner.givenName} and Anaise ${base.owner.familyName} · ${base.owner.regionLine}`,
  /** Provider-dependent values, set in `providers.ts`. */
  email: providers.email,
  schedulerUrl: providers.schedulerUrl,
  turnstileSiteKey: providers.turnstileSiteKey,
} as const;

export type Offer = { name: string; line: string; button: string; href: string };

/** The two offers (Grant, 2026-12-20; docs/superpowers/specs/2026-12-20-refresh-copy-deck.md). The Home doors show these words from the `home-doors` block in src/content/pages/home.json, where the owner can change them. */
export const offers = {
  website: {
    name: "Websites you can change yourself",
    line: "I build it fast with AI. You change it by tapping or talking. I host it and check every change before it goes live. A website is $750 right now, plus hosting from $17 a month.",
    button: "Start a website →",
    href: "/contact?topic=website",
  },
  system: {
    name: "Business apps set up for you",
    line: "Your CRM and the apps around it: projects, analytics and bookkeeping. I set them up, connect them to what you already use, and train the people who'll use them.",
    button: "See business apps →",
    href: "/business-apps",
  },
} as const satisfies Record<string, Offer>;

// The framework steps live in an import-free module so the browser can read them without site.config.ts.
export { framework, type FrameworkStep, type FrameworkStepKey } from "./framework-steps.ts";

/**
 * Launch gate for the open decisions in the spec (E9 #8-11). Flip a flag to `true` once Grant has confirmed the choice;
 * `npm run check:placeholders` fails while any flag is `false`.
 */
export const decisionsConfirmed = {
  lineArtStyle: true,
} as const;

export const bookCallLabel = "Book a free 20-minute call";
/** Where the booking button goes while no scheduler is set (`contact.bookingFallbackPath`, which check:config keeps on the contact page). */
export const SCHEDULER_FALLBACK_HREF: string = base.contact.bookingFallbackPath;
