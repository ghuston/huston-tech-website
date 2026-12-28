import { buttonsUnder } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { TextLink } from "@/components/hl/TextLink";
import { BUSINESS_KEY } from "@/edit-mode/doc-keys";
import { docMark, field } from "@/edit-mode/markers";
import { Marked } from "@/edit-mode/Marked";
import { getBusiness } from "@/lib/settings";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { contactNextDefinition } from "./definition";

export function ContactNextBlock({ content, headingId, labelId }: BlockProps<ContentOf<typeof contactNextDefinition.fields>>) {
  const email = getBusiness().email.trim();
  return (
    <section aria-labelledby={labelId}>
      <Container>
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        <ol className="mt-8 max-w-measure space-y-5 text-control leading-list">
          {content.steps.map((step, index) => (
            <li key={step.lead} className="flex gap-4">
              <span aria-hidden="true" className="w-6 shrink-0 font-ui text-item font-semibold text-green">
                {index + 1}
              </span>
              <span>
                <strong {...field(`/steps/${index}/lead`)}>{step.lead}</strong> <Marked mark={field(`/steps/${index}/body`)}>{step.body}</Marked>
              </span>
            </li>
          ))}
        </ol>
        {buttonsUnder(
          <p className="mt-8 flex flex-wrap items-center gap-x-2 text-control">
            <Marked mark={field("/emailLabel")}>{content.emailLabel}</Marked>{" "}
            {email ? (
              <span {...docMark(BUSINESS_KEY)}>
                <TextLink inline href={`mailto:${email}`} mark={field("/email")}>
                  {email}
                </TextLink>
              </span>
            ) : null}
          </p>,
          content.buttons,
        )}
      </Container>
    </section>
  );
}
