// The designed placeholders for the therapy demo's photo slots (docs/demos.md, "Photo slots"). Flat shapes in the demo's own
// palette, drawn with classes (the colors are tokens in therapy.css). They are decorative: the slot hides them from
// assistive technology, and a real photo replaces them.

/** therapy/hero: a chair by a window, late light on the floor. 16:9. */
export function ChairByWindow() {
  return (
    <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" focusable="false" className="ss-art">
      <rect width="960" height="540" className="ss-f-sand" />
      <rect y="396" width="960" height="144" className="ss-f-sand-deep" />
      <rect x="210" y="70" width="320" height="300" className="ss-f-cream" />
      <rect x="226" y="86" width="140" height="268" className="ss-f-light" />
      <rect x="374" y="86" width="140" height="268" className="ss-f-light" />
      <rect x="198" y="364" width="344" height="14" className="ss-f-cream" />
      <polygon points="226,396 366,396 470,540 292,540" className="ss-f-light-soft" />
      <polygon points="374,396 514,396 640,540 520,540" className="ss-f-light-soft" />
      <rect x="620" y="250" width="26" height="146" className="ss-f-olive" />
      <ellipse cx="633" cy="236" rx="50" ry="62" className="ss-f-olive" />
      <ellipse cx="633" cy="228" rx="30" ry="40" className="ss-f-olive-light" />
      <rect x="700" y="378" width="46" height="20" className="ss-f-ink" />
      <path d="M690 254 q0 -50 60 -50 h120 q60 0 60 50 v150 h-240 z" className="ss-f-clay" />
      <rect x="670" y="330" width="40" height="80" rx="18" className="ss-f-clay-deep" />
      <rect x="910" y="330" width="40" height="80" rx="18" className="ss-f-clay-deep" />
      <rect x="690" y="344" width="260" height="62" rx="16" className="ss-f-clay-deep" />
      <rect x="704" y="406" width="14" height="42" className="ss-f-ink" />
      <rect x="922" y="406" width="14" height="42" className="ss-f-ink" />
    </svg>
  );
}

/** therapy/cups: two cups on a table. Shown in a short, wide crop. 16:9 source. */
export function TwoCups() {
  return (
    <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" focusable="false" className="ss-art">
      <rect width="960" height="540" className="ss-f-sand" />
      <rect y="330" width="960" height="210" className="ss-f-sand-deep" />
      <ellipse cx="330" cy="420" rx="130" ry="22" className="ss-f-cream" />
      <path d="M260 290 h140 v50 q0 70 -70 70 q-70 0 -70 -70 z" className="ss-f-cream" />
      <path d="M400 310 h22 q30 0 30 28 q0 28 -34 28 h-18" fill="none" strokeWidth="14" className="ss-s-cream" />
      <ellipse cx="330" cy="290" rx="70" ry="10" className="ss-f-clay-deep" />
      <ellipse cx="630" cy="430" rx="130" ry="22" className="ss-f-cream" />
      <path d="M560 300 h140 v50 q0 70 -70 70 q-70 0 -70 -70 z" className="ss-f-clay" />
      <path d="M700 320 h22 q30 0 30 28 q0 28 -34 28 h-18" fill="none" strokeWidth="14" className="ss-s-clay" />
      <ellipse cx="630" cy="300" rx="70" ry="10" className="ss-f-clay-deep" />
      <path d="M312 262 q-14 -26 0 -52 q14 -26 0 -52" fill="none" strokeWidth="5" strokeLinecap="round" className="ss-s-olive" />
      <path d="M352 262 q-14 -26 0 -52" fill="none" strokeWidth="5" strokeLinecap="round" className="ss-s-olive" />
      <path d="M612 272 q-14 -26 0 -52 q14 -26 0 -52" fill="none" strokeWidth="5" strokeLinecap="round" className="ss-s-olive" />
    </svg>
  );
}
