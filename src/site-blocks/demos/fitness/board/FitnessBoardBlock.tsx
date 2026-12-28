import { field } from "@/edit-mode/markers";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { TodayMark } from "./TodayMark";
import type { fitnessBoardDefinition } from "./definition";

type Kind = "foundations" | "squat" | "red" | "full" | "closed" | "other";

/** The plate color a class carries, by its name; the name stays on the tile, so the color is never the only cue. */
function kindOf(text: string): Kind {
  const t = text.trim().toLowerCase();
  if (t === "closed" || t === "") return "closed";
  if (t.startsWith("foundation")) return "foundations";
  if (t.startsWith("squat")) return "squat";
  if (t === "press" || t === "hinge" || t === "pull") return "red";
  if (t.startsWith("full")) return "full";
  return "other";
}
const LEGEND_KINDS: Kind[] = ["foundations", "squat", "red", "full"];

export function FitnessBoardBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof fitnessBoardDefinition.fields>>) {
  const tableId = `${headingId}-table`;
  let ring = 0;
  return (
    <section id={anchor} aria-labelledby={labelId} className="lh-section lh-boardsec">
      <div className="lh-wide">
        <h2 id={headingId} className="lh-h2" data-arrive="rise" {...field("/heading")}>
          {content.heading}
        </h2>
        <div className="lh-board" data-arrive="board">
          <p className="lh-legend-label" {...field("/legendLabel")}>
            {content.legendLabel}
          </p>
          <ul className="lh-legend">
            {content.legend.map((item, index) => (
              <li key={index} className={`lh-k-${LEGEND_KINDS[index] ?? "other"}`}>
                <span className="lh-glyph" aria-hidden="true" />
                <span {...field(`/legend/${index}/text`)}>{item.text}</span>
              </li>
            ))}
          </ul>
          <p className="lh-hint" {...field("/hint")}>
            {content.hint}
          </p>
          <p className="lh-caption" id={`${tableId}-cap`} {...field("/caption")}>
            {content.caption}
          </p>
          <div className="lh-scrollwrap">
          <div className="lh-scroll" role="region" aria-labelledby={`${tableId}-cap`} tabIndex={0}>
            <table className="lh-table" id={tableId} aria-labelledby={`${tableId}-cap`}>
              <thead>
                <tr>
                  <th scope="col" {...field("/timeHeader")}>
                    {content.timeHeader}
                  </th>
                  {content.days.map((day, index) => (
                    <th key={index} scope="col" data-day={(index + 1) % 7} {...field(`/days/${index}/text`)}>
                      {day.text}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {content.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    <th scope="row" {...field(`/rows/${rowIndex}/time`)}>
                      {row.time}
                    </th>
                    {row.cells.map((cell, cellIndex) => {
                      const kind = kindOf(cell.text);
                      const step = kind === "foundations" ? ring++ : 0;
                      return (
                        <td key={cellIndex}>
                          <span className={`lh-cls lh-k-${kind}`} data-n={Math.min(step, 15)}>
                            <span className="lh-glyph" aria-hidden="true" />
                            <span {...field(`/rows/${rowIndex}/cells/${cellIndex}/text`)}>{cell.text}</span>
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
          <div className="lh-tray" aria-hidden="true" />
        </div>
        <p className="lh-table-note" {...field("/note")}>
          {content.note}
        </p>
      </div>
      <TodayMark tableId={tableId} />
    </section>
  );
}
