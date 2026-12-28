import { buttonsUnder } from "@/components/hl/ButtonRow";
import { Container } from "@/components/hl/Container";
import { PhoneScreens } from "@/components/hl/PhoneScreens";
import { TalkPairs } from "@/components/hl/TalkPairs";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { systemsDemoDefinition } from "./definition";

export function SystemsDemoBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof systemsDemoDefinition.fields>>) {
  const words = (
    <>
      <h2 id={headingId} {...field("/heading")} className="font-ui text-h2 font-bold">
        {content.heading}
      </h2>
      <p className="mt-5 max-w-intro text-body" {...field("/body")}>
        {content.body}
      </p>
      {buttonsUnder(
        <div className="mt-10 max-w-note">
          <TalkPairs pairs={content.pairs} pointer="/pairs" />
        </div>,
        content.buttons,
      )}
    </>
  );
  const screens = <PhoneScreens screens={content.screens} label={content.screensLabel} note={content.screensNote} pointer={{ screens: "/screens", note: "/screensNote" }} />;
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-12 md:scroll-mt-16">
      <Container>
        {content.sideBySide ? (
          <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center xl:gap-16">
            <div>{words}</div>
            <div className="min-w-0">{screens}</div>
          </div>
        ) : (
          <>
            {words}
            <div className="mt-10">{screens}</div>
          </>
        )}
      </Container>
    </section>
  );
}
