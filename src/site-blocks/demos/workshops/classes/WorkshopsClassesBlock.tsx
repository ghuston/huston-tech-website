import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { DemoPhoto } from "../../shared/DemoPhoto";
import { ClassPhotoArt } from "../art/Art";
import type { workshopsClassesDefinition } from "./definition";
import { linkProps } from "../../shared/link-props";
import { DemoContact } from "../../shared/DemoFacts";
import { PriceText } from "../PriceText";

const SLOTS = ["workshops/linocut", "workshops/letterpress", "workshops/screen", "workshops/zine"] as const;

/** The four class tickets. Each link carries its ticket's number so the booking (a client component further down) can choose that class. */
export function WorkshopsClassesBlock({ content, anchor, headingId, labelId, business, marked }: BlockProps<ContentOf<typeof workshopsClassesDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="op-section op-stock op-classes">
      <div className="op-wide">
        <div className="op-head" data-arrive="rise">
          <h2 id={headingId} className="op-h2" {...field("/heading")}>
            {content.heading}
          </h2>
          <p className="op-p" {...field("/intro")}>
            {content.intro}
          </p>
        </div>
        <ul className="op-tickets">
          {content.tickets.map((ticket, index) => {
            const slot = SLOTS[index] ?? SLOTS[0];
            const nameId = `${headingId}-t${index}`;
            return (
              <li key={index} className="op-ticket-wrap" data-arrive="rise" data-arrive-step={index + 1}>
                <article className="op-class" aria-labelledby={nameId}>
                  <DemoPhoto slot={slot} slotId={slot} image={ticket.image} mark={field(`/tickets/${index}/image`)} sizes="(max-width: 40rem) 100vw, (max-width: 70rem) 50vw, 300px" className="op-photo op-photo-43">
                    <ClassPhotoArt index={index} />
                  </DemoPhoto>
                  <div className="op-class-body">
                    <h3 id={nameId} className="op-h3" {...field(`/tickets/${index}/name`)}>
                      {ticket.name}
                    </h3>
                    <p className="op-make" {...field(`/tickets/${index}/make`)}>
                      {ticket.make}
                    </p>
                    <dl className="op-facts-dl">
                      <div>
                        <dt {...field("/lengthLabel")}>{content.lengthLabel}</dt>
                        <dd {...field(`/tickets/${index}/length`)}>{ticket.length}</dd>
                      </div>
                      <div>
                        <dt {...field("/levelLabel")}>{content.levelLabel}</dt>
                        <dd {...field(`/tickets/${index}/level`)}>{ticket.level}</dd>
                      </div>
                      <div>
                        <dt {...field("/runsLabel")}>{content.runsLabel}</dt>
                        <dd {...field(`/tickets/${index}/runs`)}>{ticket.runs}</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="op-stub">
                    <p className="op-price">
                      <span className="op-price-n" data-op-price={ticket.name} {...field(`/tickets/${index}/price`)}>
                        <PriceText text={ticket.price} />
                      </span>
                      <span className="op-price-per" {...field("/perPerson")}>
                        {content.perPerson}
                      </span>
                    </p>
                    <a className="op-button op-button-small demo-press" href="#book-a-class" data-op-class={ticket.name} aria-label={`${content.bookLabel}: ${ticket.name}`} {...linkProps("#book")}>
                      <Marked mark={field("/bookLabel")}>{content.bookLabel}</Marked>
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        <p className="op-groups">
          <span {...field("/groups")}>{content.groups}</span>{" "}
          <DemoContact by="phone" business={business} marked={marked} />
        </p>
      </div>
    </section>
  );
}
