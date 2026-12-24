import type { Metadata } from "next";
import { sampleShowcaseRoute } from "@/lib/routes";
import { sampleShowcaseDefinitions } from "@/blocks/showcase-list";
import { pageMetadata } from "@/lib/metadata";
import { showcase } from "@/content/showcase";
import { ShowcaseBlocks } from "../showcase-blocks";

export const metadata: Metadata = pageMetadata({ title: `${showcase.title} (sample sites)`, description: showcase.description, path: sampleShowcaseRoute, noindex: true });

/** Every section of the six sample sites (docs/demos.md). Built, scanned for accessibility and removed from a production build with /blocks. */
export default function SampleShowcasePage() {
  return <ShowcaseBlocks definitions={sampleShowcaseDefinitions} />;
}
