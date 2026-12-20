import { ActionLink } from "@/components/hl/ActionLink";
import { Container } from "@/components/hl/Container";
import { TextLink } from "@/components/hl/TextLink";
import { Text } from "@/components/ui/Text";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import { fw } from "@/lib/framework";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { textColumnsDefinition } from "./definition";

export function TextColumnsBlock({ content, anchor }: BlockProps<ContentOf<typeof textColumnsDefinition.fields>>) {
  const three = content.columns.length > 2;
  return (
    <section id={anchor} className="scroll-mt-12 md:scroll-mt-16">
      <Container className={`grid gap-10 md:gap-12 ${three ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {content.columns.map((column, index) => {
          const at = `/columns/${index}`;
          return (
            <div key={column.heading}>
              <h2 {...field(`${at}/heading`)} className="font-ui text-h3 font-bold leading-tight tracking-head">
                {column.heading}
              </h2>
              {column.body ? (
                <p className="mt-4 max-w-measure text-body">
                  {column.inlineLink ? (
                    <>
                      <Marked mark={field(`${at}/body`)}>{column.body}</Marked>
                      <TextLink inline href={column.inlineLink.href} mark={field(`${at}/inlineLink/label`)}>
                        {column.inlineLink.label}
                      </TextLink>
                      <Marked mark={field(`${at}/afterLink`)}>{column.afterLink}</Marked>
                    </>
                  ) : (
                    <Marked mark={field(`${at}/body`)}>
                      <Text>{fw(column.body)}</Text>
                    </Marked>
                  )}
                </p>
              ) : null}
              {column.steps && column.steps.length > 0 ? (
                <ol className="mt-4 max-w-measure list-decimal space-y-3 pl-6 text-body marker:font-ui marker:font-bold">
                  {column.steps.map((step, stepIndex) => (
                    <li key={step.lead} className="pl-2">
                      <strong className="font-bold" {...field(`${at}/steps/${stepIndex}/lead`)}>
                        {step.lead}
                      </strong>{" "}
                      <Marked mark={field(`${at}/steps/${stepIndex}/rest`)}>{step.rest}</Marked>
                    </li>
                  ))}
                </ol>
              ) : null}
              {column.more ? (
                <div className="mt-3">
                  <ActionLink action={column.more} fallback="link" mark={field(`${at}/more/label`)} />
                </div>
              ) : null}
            </div>
          );
        })}
      </Container>
    </section>
  );
}
