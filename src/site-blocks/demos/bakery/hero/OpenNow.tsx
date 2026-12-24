"use client";

import { useSyncExternalStore } from "react";
import { openStatus, readHours, watchHours } from "../shared/hours";

type Props = { openText: string; closedText: string };

const EVERY_MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, EVERY_MINUTE);
  const stop = watchHours(onChange);
  return () => {
    window.clearInterval(timer);
    stop();
  };
}

/**
 * The "open now" line. The server cannot know the visitor's clock, so it renders an empty line of the right height; once the
 * page is in the browser this reads the hours on the page and fills it in ("open|text" is the one string it keeps, so React can
 * compare it). It checks again every minute so the line is still true when the door time passes.
 */
export function OpenNow({ openText, closedText }: Props) {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => {
      const hours = readHours();
      const status = hours === null ? null : openStatus(hours, new Date(), openText, closedText);
      return status === null ? "" : `${status.open ? "open" : "closed"}|${status.text}`;
    },
    () => "",
  );
  const bar = snapshot.indexOf("|");
  const state = bar === -1 ? "" : snapshot.slice(0, bar);
  const text = bar === -1 ? "" : snapshot.slice(bar + 1);
  return (
    <p className="nr-status" data-state={state}>
      {text === "" ? null : (
        <>
          <span className="nr-dot" aria-hidden="true" />
          <span>{text}</span>
        </>
      )}
    </p>
  );
}
