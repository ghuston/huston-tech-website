import { DOT_PATH, RING_PATH } from "./Marks";

/** The words drawn in the picture (home.json, the home-hero block). A made-up shop; never a real business. */
export type TryStackContent = {
  ariaLabel: string;
  shop: string;
  shopHeadline: string;
  tapLabel: string;
  tiles: readonly { label: string }[];
  typed: string;
  chipFigure: string;
  chipText: string;
};

/** A plain glyph for each tile, by position: letters, a picture, a swatch. Decorative. */
function TileGlyph({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 24 24" className="hl-try-glyph" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {index === 0 ? <path d="M5 7V5h14v2M12 5v14M9 19h6" /> : null}
      {index === 1 ? (
        <>
          <rect x="4" y="5" width="16" height="14" rx="3" />
          <path d="m4 16 5-5 4 4 2-2 5 5" />
        </>
      ) : null}
      {index === 2 ? (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4v16" />
        </>
      ) : null}
    </svg>
  );
}

/**
 * The editor at work on a stand-in shop (docs/STYLE-GUIDE.md §5.1, December refresh): a phone-shaped page whose headline
 * is tapped, the editor's sheet with its three tiles, a typed line, and a chip. It plays once on load, in that order, in
 * CSS only (`.hl-try-*` in hl.css), and ends in this resting design. One figure with one accessible name; the drawing
 * is decorative, so nothing is read twice. The logo's ring and dot sit behind it (§5.2).
 */
export function TryStack({ content }: { content: TryStackContent }) {
  return (
    <figure role="img" aria-label={content.ariaLabel} className="hl-try-stage">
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
      <div className="hl-try-stack" aria-hidden="true">
        <div className="hl-try-page">
          <div className="hl-try-bar">
            <i />
            <b>{content.shop}</b>
          </div>
          <svg className="hl-try-art" viewBox="0 0 218 84" preserveAspectRatio="xMidYMid slice">
            <rect width="218" height="84" className="hl-try-art-bg" />
            <ellipse cx="70" cy="58" rx="46" ry="24" className="hl-try-loaf" />
            <ellipse cx="146" cy="62" rx="40" ry="20" className="hl-try-loaf hl-try-loaf-2" />
          </svg>
          <div className="hl-try-headline">
            <p>{content.shopHeadline}</p>
            <span className="hl-try-tapring" />
            <span className="hl-try-tap">
              <i />
              {content.tapLabel}
            </span>
          </div>
          <p className="hl-try-hours">{content.typed}</p>
          <div className="hl-try-lines">
            <span />
            <span />
          </div>
        </div>
        <div className="hl-try-sheet">
          <ul className="hl-try-tiles">
            {content.tiles.map((tile, index) => (
              <li key={tile.label} className={index === 0 ? "hl-try-tile hl-try-tile-on" : "hl-try-tile"}>
                <TileGlyph index={index} />
                <span>{tile.label}</span>
              </li>
            ))}
          </ul>
          <div className="hl-try-input">
            <span className="hl-try-typed">
              {content.typed}
              <i className="hl-try-cover" />
            </span>
            <i className="hl-try-caret" />
          </div>
        </div>
        <div className="hl-try-chip">
          <i />
          <span>
            <b>{content.chipFigure}</b>
            <span>{content.chipText}</span>
          </span>
        </div>
      </div>
    </figure>
  );
}
