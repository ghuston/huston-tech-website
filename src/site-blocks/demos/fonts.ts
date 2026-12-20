import { DM_Sans, Figtree, Fraunces, Newsreader, Playfair_Display, Sora, Work_Sans } from "next/font/google";

// One display font per sample site, from the curated list in src/brand/fonts.ts (docs/demos.md). Declared only here and
// added by DemoPage to its wrapper for that demo alone, so Huston Logic's own pages never load them. `preload: false`:
// next/font writes only the @font-face rules, and the browser fetches a file when text on the page uses the family.

/** Same Side Couples Therapy: Newsreader, roman and italic, with its optical-size axis. */
export const demoTherapy = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--demo-font-therapy",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
});

/** Longhand Strength: Sora at the heavy weights. */
export const demoFitness = Sora({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--demo-font-fitness",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Fieldnote Civil: Work Sans for headings and body. */
export const demoEngineering = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--demo-font-engineering",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Harbor & Oak Floors and Remodeling: Fraunces for headlines (optical size axis)... */
export const demoHomeServices = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--demo-font-home-services",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
});

/** ...and Figtree for its body text. */
export const demoHomeServicesBody = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--demo-font-home-services-body",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Overprint Studio: DM Sans with its optical-size axis, 900 for headlines and 700 for class names and prices (the font is variable in weight). */
export const demoWorkshops = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--demo-font-workshops",
  display: "swap",
  preload: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Navel & Rye Bakehouse: Playfair Display at the heavy weights, for the sign, headlines and menu section names. */
export const demoBakery = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  style: ["normal"],
  variable: "--demo-font-bakery",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
});

/** The class names that put a demo's font variables on its wrapper. */
export const DEMO_FONT_CLASSES: Record<string, string> = {
  therapy: demoTherapy.variable,
  fitness: demoFitness.variable,
  engineering: demoEngineering.variable,
  "home-services": `${demoHomeServices.variable} ${demoHomeServicesBody.variable}`,
  workshops: demoWorkshops.variable,
  bakery: demoBakery.variable,
};
