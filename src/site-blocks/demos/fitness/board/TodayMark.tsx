"use client";

import { useEffect } from "react";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/**
 * Marks today's column on the class board once the page is in the browser (the server cannot know the visitor's day).
 * It sets `data-today` on that column's cells and `aria-current="date"` on its header, and renders nothing. Without
 * JavaScript the board is complete, only without the marker. Same family as DemoMotion: minimal, no state.
 */
export function TodayMark({ tableId }: { tableId: string }) {
  useEffect(() => {
    const table = document.getElementById(tableId);
    if (table === null) return;
    const today = DAYS[new Date().getDay()];
    const heads = [...table.querySelectorAll("thead th")];
    const column = heads.findIndex((th) => (th.textContent ?? "").trim().slice(0, 3).toLowerCase() === today);
    if (column < 1) return;
    heads[column]?.setAttribute("aria-current", "date");
    for (const row of table.querySelectorAll("tr")) row.children[column]?.setAttribute("data-today", "");
  }, [tableId]);
  return null;
}
