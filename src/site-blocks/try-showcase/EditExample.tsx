import { CircleTick } from "@/components/hl/Tick";
import { InViewOnce } from "@/components/ui/InViewOnce";
import { field } from "@/edit-mode/markers";
import type { ContentOf } from "@/blocks/schema";
import type { tryShowcaseDefinition } from "./definition";

export type EditExampleContent = NonNullable<ContentOf<typeof tryShowcaseDefinition.fields>["example"]>;

/** A small made-up web page: the shop's name, a label for which version it is, a grey bar where its words would be, and the hours line. */
function PageCard({ shop, label, line, after, live }: { shop: string; label: string; line: string; after?: boolean; live?: string }) {
  return (
    <div data-ex={after ? "after" : undefined} className={`overflow-hidden rounded-card border bg-white shadow-card ${after ? "border-green" : "border-ink/10"}`}>
      <div className="flex items-center gap-2.5 border-b border-hairline bg-silver px-3.5 py-2.5">
        <span className={`rounded-pill px-2.5 py-1.5 font-ui text-tag font-semibold ${after ? "bg-green text-white" : "bg-silver-2 text-ink-2"}`}>{label}</span>
        <b className="font-ui text-small font-semibold">{shop}</b>
        {live ? (
          <span data-ex="live" className="ml-auto inline-flex items-center gap-1.5 rounded-pill bg-green px-3 py-1.5 font-ui text-tag font-semibold text-white">
            <i aria-hidden="true" className="size-1.5 rounded-pill bg-white" />
            {live}
          </span>
        ) : null}
      </div>
      <div className="px-3.5 pb-3.5 pt-3">
        <i className="block h-2 w-3/5 rounded-pill bg-hairline" />
        <p className={`mt-3 rounded-btn border px-3 py-2.5 font-ui text-control font-semibold leading-tight ${after ? "border-green bg-tint text-ink" : "border-hairline text-ink-2"}`}>{line}</p>
      </div>
    </div>
  );
}

/**
 * One edit, start to finish, drawn in HTML and CSS: the shop's page before, what the owner says, the same page after with its
 * two checks, and the Live chip. The picture is one image with one accessible name (`ariaLabel`), so everything inside is
 * decorative and nothing is read twice; the note under it is plain visible text. Its one moment (docs/STYLE-GUIDE.md §9.4)
 * plays once when it comes into view: said, then after, then the ticks, then the chip. Without JavaScript or with reduced
 * motion everything shows at once.
 */
export function EditExample({ example, className = "" }: { example: EditExampleContent; className?: string }) {
  return (
    <InViewOnce className={`hl-ex ${className}`} threshold={0.3}>
      <figure role="img" aria-label={example.ariaLabel} className="m-0 flex flex-col gap-3.5">
        <PageCard shop={example.shop} label={example.beforeLabel} line={example.beforeLine} />
        <div data-ex="say" className="self-end text-right">
          <p className="font-ui text-small font-medium text-ink-2">{example.sayLabel}</p>
          <p className="hl-ex-bubble mt-1 inline-block bg-ink px-4 py-3 text-left font-ui text-control font-medium leading-tight text-silver">{example.said}</p>
        </div>
        <PageCard shop={example.shop} label={example.afterLabel} line={example.afterLine} after live={example.liveChip} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-ui text-small font-medium">
          <span data-ex="check" className="inline-flex items-center gap-1.5">
            <CircleTick draw className="size-4.5" />
            {example.accessibilityCheck}
          </span>
          <span data-ex="check" className="inline-flex items-center gap-1.5">
            <CircleTick draw className="size-4.5" />
            {example.securityCheck}
          </span>
        </div>
      </figure>
      <p className="mt-3 text-small text-ink-2" {...field("/example/note")}>
        {example.note}
      </p>
    </InViewOnce>
  );
}
