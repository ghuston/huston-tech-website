import { BUSINESS_KEY } from "@/edit-mode/doc-keys";
import { docMark, field } from "@/edit-mode/markers";
import type { BusinessData } from "@/settings/business";

/** The studio's name as its two-ink wordmark: the first word heavy over a pink copy, the rest beside it. */
export function Wordmark({ business, marked, className }: { business?: BusinessData; marked?: boolean; className: string }) {
  const [first = "", ...rest] = (business?.name ?? "").split(" ");
  return (
    <p className={className} {...(marked === true ? docMark(BUSINESS_KEY) : {})}>
      <span {...(marked === true ? field("/name") : {})}>
        <span className="op-wm-a">{first}</span>
        {rest.length > 0 ? <span className="op-wm-b"> {rest.join(" ")}</span> : null}
      </span>
    </p>
  );
}
