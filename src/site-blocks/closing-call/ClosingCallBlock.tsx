import { ActionLink } from "@/components/hl/ActionLink";
import { ClosingCtaInner } from "@/components/hl/ClosingCta";
import { TwoVoice } from "@/components/hl/TwoVoice";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { closingCallDefinition } from "./definition";

/** The closing call to action. Two lines make the two-voice heading and a full-width phone button; one `heading` makes a plain H2. */
export function ClosingCallBlock({ content }: BlockProps<ContentOf<typeof closingCallDefinition.fields>>) {
  const twoVoice = content.line1 !== undefined && content.line2 !== undefined;
  const heading = twoVoice ? <TwoVoice line1={content.line1 as string} line2={content.line2 as string} marks={{ line1: field("/line1"), line2: field("/line2") }} /> : <h2 className="font-ui text-h2 font-bold" {...field("/heading")}>
      {content.heading}
    </h2>;
  return (
    <section>
      <ClosingCtaInner heading={heading} body={content.body} bodyMark={field("/body")}>
        <ActionLink action={content.cta} fallback="button" fullWidthOnMobile={twoVoice} mark={field("/cta/label")} />
        {content.secondary ? <ActionLink action={content.secondary} fallback="link" mark={field("/secondary/label")} /> : null}
      </ClosingCtaInner>
    </section>
  );
}
