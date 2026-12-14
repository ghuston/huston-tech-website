"use client";

import { useEffect } from "react";

/**
 * The one scroll-reveal for the sample sites (docs/demos.md, "Motion"). It sets `data-arrived` on each `[data-arrive]`
 * element the first time it is in view (any part showing, or already above the viewport after a jump) and then stops watching it. The start
 * frames are in shared/motion.css, gated behind `html.js` and no-preference motion, so without this script, without
 * IntersectionObserver or under reduced motion everything is already in its end state. Renders nothing.
 */
export function DemoMotion() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const arrive = (el: Element) => el.setAttribute("data-arrived", "");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            arrive(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0 },
    );
    for (const el of document.querySelectorAll("[data-arrive]:not([data-arrived])")) {
      if (el.getBoundingClientRect().top < window.innerHeight) arrive(el);
      else observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return null;
}
