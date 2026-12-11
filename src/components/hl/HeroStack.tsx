import { Marked } from "@/edit-mode/Marked";
import { fieldAt } from "./fieldAt";
import { DOT_PATH, RING_PATH } from "./Marks";
import { StackTilt } from "./PointerTilt";

/** The words on the stack's cards (home.json, the home-hero block). All names are invented stand-ins. */
export type HeroStackContent = {
  ariaLabel: string;
  board: { heading: string; rows: readonly { name: string; detail: string; status: string; highlighted: boolean }[] };
  say: { tag: string; said: string };
  brief: { tag: string; name: string; time: string; line: string };
  rule: { tag: string; rule: string; undo: string };
  chip: { figure: string; label: string };
};

/**
 * The H1 drawn as a picture (docs/STYLE-GUIDE.md §5.1, Revision 8): in front, the owner's board with the new
 * follow-up for Dana; around it, the spoken note that created it, the brief before the next call and a rule added by
 * asking. One image with one accessible name; everything inside is decorative, so nothing is read twice.
 * The words on the cards live in src/content/pages/home.json and are invented stand-ins.
 */
/** `pointer` is where `content` sits in the block (for example "/stack"); with it, each field is marked for Edit mode. */
export function HeroStack({ content, pointer }: { content: HeroStackContent; pointer?: string }) {
  const { board, say, brief, rule, chip } = content;
  const mk = (path: string) => fieldAt(pointer, path);
  return (
    <figure role="img" aria-label={content.ariaLabel} className="hl-stage">
      {/* The badge's ring, with the dot travelling it into its gap on load. Same path data as the logo. */}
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
      <StackTilt max={5}>
        <div className="hl-card hl-c-say">
          <span className="hl-tag" {...mk("/say/tag")}>
            {say.tag}
          </span>
          <p className="hl-say-bubble" {...mk("/say/said")}>
            {say.said}
          </p>
        </div>
        {/* DOM order is paint order on phones (no 3D): the brief sits over the rule card. */}
        <div className="hl-card hl-c-rule">
          <span className="hl-tag" {...mk("/rule/tag")}>
            {rule.tag}
          </span>
          <p>
            <b {...mk("/rule/rule")}>{rule.rule}</b>
          </p>
          <p className="hl-muted mt-1" {...mk("/rule/undo")}>
            {rule.undo}
          </p>
        </div>
        <div className="hl-card hl-c-brief">
          <span className="hl-tag" {...mk("/brief/tag")}>
            {brief.tag}
          </span>
          <div className="hl-row">
            <b {...mk("/brief/name")}>{brief.name}</b>
            <span className="hl-muted" {...mk("/brief/time")}>
              {brief.time}
            </span>
          </div>
          <p className="hl-muted mt-1" {...mk("/brief/line")}>
            {brief.line}
          </p>
        </div>
        <div className="hl-card hl-c-board">
          <p className="hl-board-h" {...mk("/board/heading")}>
            {board.heading}
          </p>
          <ul className="hl-board-rows">
            {board.rows.map((row, index) => (
              <li key={row.name} className={row.highlighted ? "hl-row-new" : undefined}>
                <span>
                  <b {...mk(`/board/rows/${index}/name`)}>{row.name}</b>
                  <br />
                  <Marked mark={mk(`/board/rows/${index}/detail`)}>{row.detail}</Marked>
                </span>
                <span className="hl-board-status" {...mk(`/board/rows/${index}/status`)}>
                  {row.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="hl-chip">
          <i />
          <span>
            <b {...mk("/chip/figure")}>{chip.figure}</b>
            <Marked mark={mk("/chip/label")}>{chip.label}</Marked>
          </span>
        </div>
      </StackTilt>
    </figure>
  );
}
