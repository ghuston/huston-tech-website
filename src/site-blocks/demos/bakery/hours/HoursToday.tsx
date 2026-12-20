"use client";

import { useEffect } from "react";
import { HOURS_TABLE_ID } from "../shared/hours";

const EVERY_MINUTE = 60_000;

/**
 * Marks today's row of the hours table once the page is in the browser (the server cannot know the visitor's day): `data-today`
 * on the row and `aria-current="date"` on its day name. Each row carries `data-weekday` (0 is Sunday), so renamed days still
 * match. Renders nothing; without JavaScript the table is complete, only without the marker.
 */
export function HoursToday() {
  useEffect(() => {
    const mark = () => {
      const table = document.getElementById(HOURS_TABLE_ID);
      if (table === null) return;
      const today = String(new Date().getDay());
      for (const row of table.querySelectorAll("tbody tr")) {
        const th = row.querySelector("th");
        if (row.getAttribute("data-weekday") === today) {
          row.setAttribute("data-today", "");
          th?.setAttribute("aria-current", "date");
        } else {
          row.removeAttribute("data-today");
          th?.removeAttribute("aria-current");
        }
      }
    };
    mark();
    const timer = window.setInterval(mark, EVERY_MINUTE);
    return () => window.clearInterval(timer);
  }, []);
  return null;
}
