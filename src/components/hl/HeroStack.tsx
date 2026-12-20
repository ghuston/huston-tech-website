import { DOT_PATH, RING_PATH } from "./Marks";
import { StackTilt } from "./PointerTilt";
import { CircleTick } from "./Tick";

/** The words in the picture (home.json, the home-hero block). Every name is an invented stand-in. */
export type HeroStackContent = {
  ariaLabel: string;
  shop: string;
  before: { tag: string; line: string };
  say: { tag: string; said: string };
  after: { tag: string; line: string };
  checks: readonly { text: string }[];
  live: string;
};

/** A small page: a browser bar with the shop's name and a label, two grey bars where its words would be, and the hours line. */
function PageCard({ className, shop, tag, line }: { className: string; shop: string; tag: string; line: string }) {
  return (
    <div className={`hl-card hl-pg ${className}`}>
      <div className="hl-pg-bar">
        <span className="hl-pg-dots" />
        <b>{shop}</b>
        <span className="hl-pg-tag">{tag}</span>
      </div>
      <div className="hl-pg-body">
        <i className="hl-pg-bar-1" />
        <i className="hl-pg-bar-2" />
        <p className="hl-pg-hours">{line}</p>
      </div>
    </div>
  );
}

/**
 * The H1's promise drawn as one edit (docs/STYLE-GUIDE.md §5.1, direction B): a page before, what the owner says, the
 * same page after, the two checks and a Live chip. One image with one accessible name; everything inside is decorative
 * and its words are invented stand-ins, so nothing is read twice. On load it plays once, in order: said, after, the
 * checks draw, live (§9.4). The ring behind it is the badge's, with its dot travelling into the gap.
 */
export function HeroStack({ content }: { content: HeroStackContent }) {
  const { shop, before, say, after, checks, live } = content;
  return (
    <figure role="img" aria-label={content.ariaLabel} className="hl-stage">
      <svg className="hl-ringbg" viewBox="-380.18 -380.18 760.36 760.36" aria-hidden="true">
        <g transform="translate(-766.97 -435.17)">
          <path className="hl-ring-r" d={RING_PATH} />
        </g>
        <g className="hl-orbit">
          <g transform="translate(-766.97 -435.17)">
            <path className="hl-ring-d" d={DOT_PATH} />
          </g>
        </g>
      </svg>
      <StackTilt max={4}>
        <PageCard className="hl-pg-before" shop={shop} tag={before.tag} line={before.line} />
        <div className="hl-card hl-c-say">
          <span className="hl-tag">{say.tag}</span>
          <p className="hl-say-bubble">{say.said}</p>
        </div>
        <PageCard className="hl-pg-after" shop={shop} tag={after.tag} line={after.line} />
        {checks.map((check, index) => (
          <div key={index} className={`hl-check hl-check-${index + 1}`}>
            <CircleTick draw className="size-4.5" />
            <span>{check.text}</span>
          </div>
        ))}
        <div className="hl-chip">
          <i />
          <b>{live}</b>
        </div>
      </StackTilt>
    </figure>
  );
}
