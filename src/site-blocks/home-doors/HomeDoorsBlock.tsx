import { DoorBand } from "@/components/hl/DoorBand";
import { field } from "@/edit-mode/markers";
import { TRY_IT } from "@/edit-mode/try-it-build";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { homeDoorsDefinition } from "./definition";

/**
 * The two doors: each one's name, line and button are fields of this block; DoorBand sets the section's `hello` id. The optional
 * try-it link goes under them, only in a build that carries try-it mode: without it the link would open a plain page.
 */
export function HomeDoorsBlock({ content }: BlockProps<ContentOf<typeof homeDoorsDefinition.fields>>) {
  const link = TRY_IT ? content.tryLink : undefined;
  return <DoorBand doors={content.doors} label={content.label} link={link} linkMark={field("/tryLink/label")} />;
}
