import { DoorBand } from "@/components/hl/DoorBand";
import { offers } from "@/content/site";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeDoorsDefinition } from "./definition";

/**
 * The two doors. Their words are the site's two offers (site.ts); DoorBand sets the section's `hello` id. The optional
 * try-it link goes under them, only in a build that carries try-it mode: without it the link would open a plain page.
 */
export function HomeDoorsBlock({ content }: BlockProps<ContentOf<typeof homeDoorsDefinition.fields>>) {
  const link = TRY_IT ? content.tryLink : undefined;
  return <DoorBand doors={[offers.website, offers.system]} label={content.label} link={link} linkMark={field("/tryLink/label")} />;
}
