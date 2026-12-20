"use client";

import { useEffect } from "react";

const EVERY_MINUTE = 60_000;

/**
 * Stamps the tickets whose oven time has passed. Each ticket's `li` carries `data-minutes` (the oven time as minutes after
 * midnight, worked out on the server from the page file); once the page is in the browser this sets `data-out` on the ones
 * already past the visitor's clock, and the stylesheet swaps "Out at ..." for the stamp. It renders nothing and checks
 * again every minute. Without JavaScript every ticket simply shows its oven time.
 */
export function BakeClock({ railId }: { railId: string }) {
  useEffect(() => {
    const mark = () => {
      const rail = document.getElementById(railId);
      if (rail === null) return;
      const now = new Date();
      const minutes = now.getHours() * 60 + now.getMinutes();
      for (const slot of rail.querySelectorAll("[data-minutes]")) {
        const at = Number(slot.getAttribute("data-minutes"));
        if (Number.isFinite(at) && at >= 0 && minutes >= at) slot.setAttribute("data-out", "");
        else slot.removeAttribute("data-out");
      }
    };
    mark();
    const timer = window.setInterval(mark, EVERY_MINUTE);
    return () => window.clearInterval(timer);
  }, [railId]);
  return null;
}
