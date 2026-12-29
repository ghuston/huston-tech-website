import { Container } from "@/components/hl/Container";
import { TextLink } from "@/components/hl/TextLink";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { insightsIndexDefinition } from "./definition";

/**
 * Insights index (docs/website-plan.md B5). There are no articles yet (`items` is empty: this block has no collection),
 * so the category row stays hidden and only the empty-state line shows. Once there are articles the row is static:
 * "All" is current and the rest are plain labels, not links.
 */
export function InsightsIndexBlock({ content, items }: BlockProps<ContentOf<typeof insightsIndexDefinition.fields>>) {
  return (
    <section aria-label="Articles">
      <Container>
        {items.length > 0 ? (
          <ul aria-label="Categories" className="mb-10 flex flex-wrap gap-x-7">
            {content.categories.map((category, index) => {
              const active = index === 0;
              return (
                <li
                  key={index}
                  aria-current={active ? "true" : undefined}
                  className={`inline-flex min-h-11 items-center font-ui text-chip font-medium ${active ? "underline decoration-rust decoration-link underline-offset-third-em" : "text-ink-2"}`}
                >
                  {category.text}
                </li>
              );
            })}
          </ul>
        ) : null}
        <p className="max-w-intro text-body">
          <Marked mark={field("/emptyText")}>{content.emptyText}</Marked>{" "}
          {content.askLink && (
            <TextLink inline href={content.askLink.href} mark={field("/askLink/label")}>
              {content.askLink.label}
            </TextLink>
          )}
        </p>
      </Container>
    </section>
  );
}
