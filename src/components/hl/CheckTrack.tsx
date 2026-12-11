import { InViewOnce } from "@/components/ui/InViewOnce";
import { fieldAt } from "./fieldAt";
import { CheckTick } from "./Tick";

type Stop = { title: string; line?: string };

/**
 * The checks every build passes, on a piece of the logo's track (docs/website-rev8.md B1 §4): from 1200px a horizontal
 * 16px white track with a 60px white station and a tick for each check, and the rust dot resting in the gap at the
 * last stop ("Then it goes live."). Below 1200px the same track runs down the left, like DetailedSteps. The stops are
 * a real sequence, so it is an ordered list. Geometry lives in hl.css (`.hl-track`). The section's one moment (§9.4):
 * once the track is 35% in view the dot travels from the first station to its rest and each tick draws as it passes.
 * The dot sits in `.hl-track-run`, a box from the first station to the dot's rest, so the travel is a percentage of
 * that box and nothing is measured. `--i` (the stop's index) times the ticks.
 */
export function CheckTrack({ stops, pointer }: { stops: readonly Stop[]; /** Edit mode: the stops list's pointer in the block (for example "/stops"). */ pointer?: string }) {
  return (
    <InViewOnce as="ol" className="hl-track" threshold={0.35}>
      {stops.map((stop, index) => {
        const last = index === stops.length - 1;
        return (
          <li
            key={stop.title}
            className={last ? "hl-stop hl-stop-end" : "hl-stop"}
          >
            <span aria-hidden="true" className="hl-stop-bar" />
            {last ? (
              <span aria-hidden="true" className="hl-track-run">
                <span className="hl-track-dot" />
              </span>
            ) : (
              <span aria-hidden="true" className="hl-stop-st">
                <CheckTick draw className="hl-stop-tick" />
              </span>
            )}
            <p className="hl-stop-text">
              <b className="block font-ui font-semibold text-ink" {...fieldAt(pointer, `/${index}/title`)}>
                {stop.title}
              </b>
              {stop.line ? (
                <span className="mt-0.5 block text-label leading-compact text-ink-2 track:mt-1" {...fieldAt(pointer, `/${index}/line`)}>
                  {stop.line}
                </span>
              ) : null}
            </p>
          </li>
        );
      })}
    </InViewOnce>
  );
}
