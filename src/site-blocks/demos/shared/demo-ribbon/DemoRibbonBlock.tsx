import Link from "next/link";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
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
    <aside className="demo-ribbon" aria-label="About this sample site">
      <p>
        <Link href="/demos">Sample site by Huston Logic.</Link> <DemoFact fact="name" business={business} marked={marked} /> is made up. No real business or services.
      </p>
      {TRY_IT ? (
        <a href="?try-it" className="demo-try">
          Try editing this site
        </a>
      ) : null}
    </aside>
  );
}
