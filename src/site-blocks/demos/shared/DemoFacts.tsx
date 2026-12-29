import { BUSINESS_KEY } from "@/edit-mode/doc-keys";
import { docMark, field } from "@/edit-mode/markers";
import { Marked } from "@/edit-mode/Marked";
import { businessDetailsView, contactLines } from "@/lib/chrome-view";
import type { BusinessData } from "@/settings/business";
import { todayIn } from "@/settings/notice";
import { siteConfig } from "../../../../site.config";

/** What a demo block gets from the renderer: its sample site's own business, and whether its parts carry Edit mode marks (not in the /blocks showcase). */
type Own = { business?: BusinessData; marked?: boolean };

const shownBusiness = (business: BusinessData | undefined): BusinessData => {
  if (business === undefined) throw new Error("A demo block needs its sample site's business (src/content/demos/<id>.json).");
  return business;
};
const marksFor = (marked: boolean | undefined) => ({
  doc: marked === true ? docMark(BUSINESS_KEY) : {},
  mark: (pointer: string) => (marked === true ? field(pointer) : {}),
});

/**
 * One fact of the sample site's business, in words: its name, or its address on one line. Every place that shows the fact uses
 * this, so one change changes them all, as on a real site.
 */
export function DemoFact({ fact, business, marked, className }: Own & { fact: "name" | "address"; className?: string }) {
  const own = shownBusiness(business);
  const { doc, mark } = marksFor(marked);
  return (
    <span className={className} {...doc}>
      {fact === "name" ? (
        <span {...mark("/name")}>{own.name}</span>
      ) : (
        own.address.map((line, index) => (
          <span key={index}>
            {index > 0 ? ", " : ""}
            <span {...mark(`/address/${index}`)}>{line}</span>
          </span>
        ))
      )}
    </span>
  );
}

/** The sample site's phone number or email address as a link; nothing when the business has none. `className` goes on the link. */
export function DemoContact({ by, business, marked, className }: Own & { by: "phone" | "email"; className?: string }) {
  const line = contactLines(shownBusiness(business))[by];
  if (line === null) return null;
  const { doc, mark } = marksFor(marked);
  return (
    <span className="demo-contact" {...doc}>
      {/* A full tap area where no sample stylesheet is loaded (the showcase); a sample's own CSS, being unlayered, still wins. */}
      <a href={line.href ?? undefined} className={["inline-flex min-h-11 items-center", className].filter(Boolean).join(" ")}>
        <Marked mark={mark(`/${by}`)}>{line.text}</Marked>
      </a>
    </span>
  );
}

/**
 * The sample site's opening hours: the week, any days off and different hours, and the note, all from its business details, so
 * the hours and closed-day jobs show here. Its block says `serves: ["hours"]`. The rows are `div > dt + dd` (the editor redraws
 * them that way); a demo styles them with its own CSS under `className`.
 */
export function DemoHours({ business, marked, className = "", id }: Own & { className?: string; id?: string }) {
  const view = businessDetailsView(shownBusiness(business), todayIn(siteConfig.business.timeZone, new Date()));
  const { doc, mark } = marksFor(marked);
  const rows = (list: { days: string; time: string }[]) =>
    list.map((row, index) => (
      <div key={index}>
        <dt>{row.days}</dt>
        <dd>{row.time}</dd>
      </div>
    ));
  return (
    <div className={`demo-hours ${className}`} {...doc}>
      <dl className="demo-hours-week" id={id} {...mark("/hours")}>
        {rows(view.hours)}
      </dl>
      {view.specialHours.length > 0 ? (
        <dl className="demo-hours-special" {...mark("/specialHours")}>
          {rows(view.specialHours)}
        </dl>
      ) : null}
      {view.hoursNote ? (
        <p className="demo-hours-note" {...mark("/hoursNote")}>
          {view.hoursNote}
        </p>
      ) : null}
    </div>
  );
}
