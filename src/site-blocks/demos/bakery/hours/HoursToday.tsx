"use client";

import { useEffect } from "react";
import { daysOfRun, HOURS_LIST_ID, watchHours } from "../shared/hours";

const EVERY_MINUTE = 60_000;

/**
 * Marks today's row of the opening hours once the page is in the browser (the server cannot know the visitor's day):
 * `data-today` on the row, and `aria-current="date"` and the Today tag on its day names. A row can stand for a run of days
 * ("Wednesday to Friday"), so the run that holds today is marked. It marks again when the editor redraws the rows. Renders
 * nothing; without JavaScript the hours are complete, only without the marker.
 */
export function HoursToday({ label }: { label: string }) {
  useEffect(() => {
    const mark = () => {
      const today = new Date().getDay();
      for (const row of document.querySelectorAll(`#${HOURS_LIST_ID} > div`)) {
        const term = row.querySelector("dt");
        if (daysOfRun(term?.textContent ?? "").includes(today)) {
          row.setAttribute("data-today", "");
          term?.setAttribute("aria-current", "date");
          term?.setAttribute("data-today-tag", label);
        } else {
          row.removeAttribute("data-today");
          term?.removeAttribute("aria-current");
          term?.removeAttribute("data-today-tag");
        }
      }
    };
    mark();
    const timer = window.setInterval(mark, EVERY_MINUTE);
    const stop = watchHours(mark);
    return () => {
      window.clearInterval(timer);
      stop();
    };
  }, [label]);
  return null;
}
