"use client";

import { useId, useState, useSyncExternalStore } from "react";
import type { TryStackContent } from "./TryStack";

/** The longest line a visitor can type: it still fits the drawn phone's page in two lines. */
const TRY_TOY_MAX = 32;

const noSubscription = () => () => {};
/** False in the server HTML and while hydrating, true afterwards, so the first paint matches the server's. */
const useHydrated = () => useSyncExternalStore(noSubscription, () => true, () => false);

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
 * The drawn phone, its editor sheet and the chip (TryStack draws the stage and the ring around them). The sheet's text
 * field is a real input: what a visitor types is drawn on the phone's page as they type. It is a toy, not the editor:
 * nothing is saved or sent, and a reload puts the words back. The server HTML is the resting picture with the input
 * read-only, so without JavaScript, or before it loads, the picture is the same and nothing pretends to work.
 * The input's text sits exactly where the drawn line was; a hidden copy of it (`.hl-try-typed`) keeps the width the
 * typing cover and the caret follow (hl.css).
 */
export function TryToy({ content }: { content: TryStackContent }) {
  const id = useId();
  const hydrated = useHydrated();
  const [line, setLine] = useState(content.typed.slice(0, TRY_TOY_MAX));
  return (
    <div className="hl-try-stack">
      <div className="hl-try-page" role="img" aria-label={content.ariaLabel}>
        <div className="hl-try-bar">
          <i />
          <b>{content.shop}</b>
        </div>
        <svg className="hl-try-art" viewBox="0 0 218 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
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
        <p className="hl-try-hours" data-try-line="">
          {line || "\u00a0"}
        </p>
        <div className="hl-try-lines">
          <span />
          <span />
        </div>
      </div>
      <div className="hl-try-sheet">
        <ul className="hl-try-tiles" aria-hidden="true">
          {content.tiles.map((tile, index) => (
            <li key={tile.label} className={index === 0 ? "hl-try-tile hl-try-tile-on" : "hl-try-tile"}>
              <TileGlyph index={index} />
              <span>{tile.label}</span>
            </li>
          ))}
        </ul>
        <div className="hl-try-input">
          <label htmlFor={id} className="sr-only">
            {content.inputLabel}
          </label>
          <span className="hl-try-typed" aria-hidden="true">
            {line}
            <i className="hl-try-cover" />
          </span>
          <i className="hl-try-caret" />
          <input
            id={id}
            className="hl-try-entry"
            type="text"
            value={line}
            maxLength={TRY_TOY_MAX}
            readOnly={!hydrated}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            onChange={(event) => setLine(event.target.value.slice(0, TRY_TOY_MAX))}
          />
        </div>
      </div>
      <div className="hl-try-chip" aria-hidden="true">
        <i />
        <span>
          <b>{content.chipFigure}</b>
          <span>{content.chipText}</span>
        </span>
      </div>
    </div>
  );
}
