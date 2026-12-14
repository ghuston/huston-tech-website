/**
 * The "same side" mark: two soft circles that overlap. `drift` plays the one-time opening (the circles start apart and
 * come together over 1.6 s, therapy.css); without it the mark rests overlapped. Decorative, so hidden from assistive tech.
 */
export function SameSideMark({ drift = false, className = "" }: { drift?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 36"
      aria-hidden="true"
      focusable="false"
      className={`ss-mark${drift ? " ss-mark-drift" : ""} ${className}`.trim()}
    >
      <circle cx="22" cy="18" r="15" className="ss-mark-a" />
      <circle cx="42" cy="18" r="15" className="ss-mark-b" />
    </svg>
  );
}

/** A section heading with the small mark beside it. The heading text carries its own Edit mode mark where it is used. */
export function MarkedHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="ss-heading">
      <SameSideMark className="ss-mark-small" />
      {children}
    </div>
  );
}
