import { DoorBand } from "@/components/hl/DoorBand";
import { offers } from "@/content/site";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeDoorsDefinition } from "./definition";

/** The two doors. Their words are the site's two offers (site.ts); DoorBand sets the section's `hello` id. The optional link goes under them. */
export function HomeDoorsBlock({ content }: BlockProps<ContentOf<typeof homeDoorsDefinition.fields>>) {
  return <DoorBand doors={[offers.website, offers.system]} label={content.label} link={content.tryLink} linkMark={field("/tryLink/label")} />;
}
