import type { Metadata, Viewport } from "next";
import { homeMeta } from "@/content/home";
import { siteConfig } from "@/content/site";
import { fontVariables } from "@/lib/fonts";
import { OG_IMAGE_ALT, OG_IMAGE_PATH } from "@/lib/metadata";
import { EDIT_MARKERS } from "@/edit-mode/marker-flag";
import { TRY_IT } from "@/edit-mode/try-it-build";
import { EDIT_LOADER, TRY_IT_LOADER } from "@/edit-mode/loader";
import { TagsSlot } from "@/tracking/tags-slot";
import "./palette.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: homeMeta.title,
    template: `%s | ${siteConfig.name}`,
  },
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.founder }],
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: "en_US",
    images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE_PATH] },
};

export const viewport: Viewport = {
  themeColor: "#F3F5F4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={fontVariables}>
      {/* Two literal heads, not a `null` child: a build without Edit mode must serialize exactly as before. The template's
          lead-source capture script (src/tracking/capture-script.ts) is left out on this site: it sets a first-party
          cookie, and the privacy page wording for it is Grant's decision (docs/STATUS.md, Needs Grant). */}
      {EDIT_MARKERS ? (
        <head>
          <script>{"document.documentElement.classList.add('js')"}</script>
          <script>{TRY_IT ? TRY_IT_LOADER : EDIT_LOADER}</script>
        </head>
      ) : (
        <head>
          <script>{"document.documentElement.classList.add('js')"}</script>
        </head>
      )}
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-ink px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to main content
        </a>
        {/* The header, main and footer come from app/(site)/layout.tsx (SiteChrome); /card renders its own main. */}
        {/* Before the page: its effects then run before any block's, so a block may report from a mount effect. */}
        <TagsSlot />
        {children}
      </body>
    </html>
  );
}
