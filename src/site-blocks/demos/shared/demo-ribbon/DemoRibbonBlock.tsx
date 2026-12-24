import Link from "next/link";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { demoRibbon } from "@/content/demo-ribbon";
import { DemoFact } from "../DemoFacts";
import type { demoRibbonDefinition } from "./definition";

/**
 * The honesty ribbon every sample site opens with. Its words are fixed except the business's name. The first link goes to the
 * samples page on this site; when a demo moves to its own repo this one address changes (docs/demos.md). The second opens this
 * page in try-it mode, only in a build that carries it. It is a plain anchor with a query of its own, because the demo's loader
 * runs when a page loads.
 */
export function DemoRibbonBlock({ business, marked }: BlockProps<ContentOf<typeof demoRibbonDefinition.fields>>) {
  return (
    <aside className="demo-ribbon" aria-label={demoRibbon.label}>
      <p>
        <Link href="/demos">{demoRibbon.by}</Link> <DemoFact fact="name" business={business} marked={marked} /> {demoRibbon.madeUp}
      </p>
      {TRY_IT ? (
        <a href="?try-it" className="demo-try">
          {demoRibbon.tryIt}
        </a>
      ) : null}
    </aside>
  );
}
