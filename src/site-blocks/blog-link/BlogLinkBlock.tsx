import { Container } from "@/components/hl/Container";
import { TextLink } from "@/components/hl/TextLink";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { blogLinkDefinition } from "./definition";

/** The "Read the blog" link under Home's newest posts. */
export function BlogLinkBlock({ content }: BlockProps<ContentOf<typeof blogLinkDefinition.fields>>) {
  return (
    <Container>
      <TextLink href={content.href} mark={field("/label")}>
        {content.label}
      </TextLink>
    </Container>
  );
}
