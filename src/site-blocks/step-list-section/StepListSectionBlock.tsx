import { buttonsUnder } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { stepListSectionDefinition } from "./definition";

export function StepListSectionBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof stepListSectionDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-12 md:scroll-mt-16">
      <Container>
        <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
          {content.heading}
        </h2>
        {buttonsUnder(
          <ol className="mt-6 max-w-intro list-decimal space-y-3 pl-6 text-body marker:font-ui marker:font-bold">
            {content.steps.map((step, index) => (
              <li key={step.lead} className="pl-2">
                <strong className="font-bold" {...field(`/steps/${index}/lead`)}>
                  {step.lead}
                </strong>{" "}
                <Marked mark={field(`/steps/${index}/rest`)}>{step.rest}</Marked>
              </li>
            ))}
          </ol>,
          content.buttons,
        )}
      </Container>
    </section>
  );
}
