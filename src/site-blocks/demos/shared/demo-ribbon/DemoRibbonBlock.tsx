import Link from "next/link";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { demoRibbonDefinition } from "./definition";

/**
 * The honesty ribbon every sample site opens with. Its words are fixed except the business's name. The link goes to the
 * samples page on this site; when a demo moves to its own repo this one address changes (docs/demos.md).
 */
export function DemoRibbonBlock({ content }: BlockProps<ContentOf<typeof demoRibbonDefinition.fields>>) {
  return (
    <aside className="demo-ribbon" aria-label="About this sample site">
      <p>
        <Link href="/demos">Sample site by Huston Logic.</Link>{" "}
        <Marked mark={field("/name")}>{content.name}</Marked> is made up. No real business or services.
      </p>
    </aside>
  );
}
