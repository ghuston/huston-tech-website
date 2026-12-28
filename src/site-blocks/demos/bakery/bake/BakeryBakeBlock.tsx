import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { parseSpan } from "../shared/hours";
import { BakeClock } from "./BakeClock";
import type { bakeryBakeDefinition } from "./definition";

/** "10:30 am" as minutes after midnight (the start of "10:30 am to 11 am" would work too), or -1 when it is not a time. */
function minutesOf(time: string): number {
  const span = parseSpan(`${time} to 11:59 pm`);
  return span === null ? -1 : span.open;
}

export function BakeryBakeBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof bakeryBakeDefinition.fields>>) {
  const railId = `${headingId}-rail`;
  return (
    <section id={anchor} aria-labelledby={labelId} className="nr-section nr-bake">
      <div className="nr-wide">
        <h2 id={headingId} className="nr-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <p className="nr-p" data-arrive="rise" data-arrive-step="1" {...field("/intro")}>
          {content.intro}
        </p>
        <p className="nr-hint" {...field("/hint")}>
          {content.hint}
        </p>
        <div className="nr-rail" role="region" aria-label={content.railLabel} tabIndex={0}>
          <ol className="nr-tickets" id={railId} data-arrive="drop">
            {content.tickets.map((ticket, index) => (
              <li key={index} className="nr-slot" data-minutes={minutesOf(ticket.time) < 0 ? undefined : minutesOf(ticket.time)}>
                <div className="nr-hang">
                  <span className="nr-clip" aria-hidden="true" />
                  <article className="nr-ticket">
                    <p className="nr-tk-time">
                      <span className="nr-tk-later">{content.laterLabel} </span>
                      <span className="nr-tk-clock" {...field(`/tickets/${index}/time`)}>
                        {ticket.time}
                      </span>
                    </p>
                    <h3 className="nr-tk-name" {...field(`/tickets/${index}/name`)}>
                      {ticket.name}
                    </h3>
                    <p className="nr-tk-note" {...field(`/tickets/${index}/note`)}>
                      {ticket.note}
                    </p>
                    <p className="nr-tk-amount" {...field(`/tickets/${index}/amount`)}>
                      {ticket.amount}
                    </p>
                    <p className="nr-stamp">{content.outLabel}</p>
                  </article>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="nr-table-note" {...field("/note")}>
          {content.note}
        </p>
      </div>
      <BakeClock railId={railId} />
    </section>
  );
}
