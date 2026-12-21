import { DOT_PATH, RING_PATH } from "./Marks";
import { TryToy } from "./on-demand";

/** The words drawn in the picture (home.json, the home-hero block). A made-up shop; never a real business. */
export type TryStackContent = {
  ariaLabel: string;
  shop: string;
  shopHeadline: string;
  tapLabel: string;
  tiles: readonly { label: string }[];
  typed: string;
  inputLabel: string;
  chipFigure: string;
  chipText: string;
};

/**
 * The editor at work on a stand-in shop (docs/STYLE-GUIDE.md §5.1, December refresh): a phone-shaped page whose headline
 * is tapped, the editor's sheet with its three tiles, a typed line, and a chip. It plays once on load, in that order, in
 * CSS only (`.hl-try-*` in hl.css), and ends in this resting design. The drawn page is one picture with one accessible
 * name; the sheet's text field is a real input a visitor can type in (TryToy, loaded only where this is drawn). The logo's
 * ring and dot sit behind it (§5.2).
 */
export function TryStack({ content }: { content: TryStackContent }) {
  return (
    <div className="hl-try-stage">
      <svg className="hl-try-ring" viewBox="-380.18 -380.18 760.36 760.36" aria-hidden="true">
        <g transform="translate(-766.97 -435.17)">
          <path className="hl-ring-r" d={RING_PATH} />
        </g>
        <g className="hl-orbit">
          <g transform="translate(-766.97 -435.17)">
            <path className="hl-ring-d" d={DOT_PATH} />
          </g>
        </g>
      </svg>
      <TryToy content={content} />
    </div>
  );
}
