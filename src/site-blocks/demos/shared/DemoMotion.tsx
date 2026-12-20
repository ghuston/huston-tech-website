"use client";

import { useEffect } from "react";

/**
 * The one scroll-reveal for the sample sites (docs/demos.md, "Motion"). It sets `data-arrived` on each `[data-arrive]`
 * element the first time it is in view (any part showing, or already above the viewport after a jump) and then stops watching it. The start
 * frames are in shared/motion.css, gated behind `html.demo-arrive` (set here, in the same effect that releases what is
 * already in view, so nothing on the first screen flashes) and no-preference motion: if this script never runs or throws,
 * without IntersectionObserver or under reduced motion, everything is already in its end state. Elements added later
 * (the try-it editor adds list items) are watched too. Renders nothing.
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
    const watch = (root: ParentNode) => {
      for (const el of root.querySelectorAll("[data-arrive]:not([data-arrived])")) {
        if (el.getBoundingClientRect().top < window.innerHeight) arrive(el);
        else observer.observe(el);
      }
    };
    watch(document);
    document.documentElement.classList.add("demo-arrive");
    const added = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches("[data-arrive]:not([data-arrived])")) arrive(node);
          watch(node);
        }
      }
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      added.disconnect();
    };
  }, []);
  return null;
}
