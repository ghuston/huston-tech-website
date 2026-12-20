// The designed placeholders for the therapy demo's photo slots (docs/demos.md, "Photo slots"). Soft tonal washes, window
// light and quiet silhouettes in the demo's own palette; the colors are classes defined in therapy.css. They are decorative:
// the slot hides them from assistive technology, and a real photo replaces them.

/** therapy/hero-window: an arched window, a long patch of daylight, a low chair in shadow. 3:2. */
export function HeroWindowArt() {
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false" className="ss-art">
      <defs>
        <linearGradient id="hw-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="ss-stop-wall-1" />
          <stop offset="1" className="ss-stop-wall-2" />
        </linearGradient>
        <linearGradient id="hw-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="ss-stop-light-1" />
          <stop offset="1" className="ss-stop-light-2" />
        </linearGradient>
        <linearGradient id="hw-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="ss-stop-floor-1" />
          <stop offset="1" className="ss-stop-floor-2" />
        </linearGradient>
        <filter id="hw-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <rect width="1200" height="800" fill="url(#hw-wall)" />
      <rect y="560" width="1200" height="240" fill="url(#hw-floor)" />
      <path d="M170 520 V250 a150 150 0 0 1 300 0 V520 Z" fill="url(#hw-glow)" />
      <path d="M320 100 V520 M170 330 H470" className="ss-line-frame" fill="none" strokeWidth="7" />
      <polygon points="190,560 450,560 760,800 330,800" className="ss-wash-light" filter="url(#hw-soft)" />
      <polygon points="470,200 880,250 880,420 470,470" className="ss-wash-light-faint" filter="url(#hw-soft)" />
      <polygon points="460,140 1200,20 1200,330 460,500" className="ss-beam" filter="url(#hw-soft)" />
      <path d="M760 560 q0 -120 90 -120 h120 q90 0 90 120 v40 h-300 z" className="ss-shape-deep" />
      <rect x="735" y="560" width="350" height="60" rx="30" className="ss-shape-mid" />
      <rect x="770" y="620" width="14" height="50" className="ss-shape-deep" />
      <rect x="1036" y="620" width="14" height="50" className="ss-shape-deep" />
    </svg>
  );
}

/** therapy/two-cups: two cups on a table, window light across them. 3:2. */
export function TwoCupsArt() {
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false" className="ss-art">
      <defs>
        <linearGradient id="tc-wall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="ss-stop-wall-2" />
          <stop offset="1" className="ss-stop-light-1" />
        </linearGradient>
        <linearGradient id="tc-table" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="ss-stop-floor-1" />
          <stop offset="1" className="ss-stop-floor-2" />
        </linearGradient>
        <filter id="tc-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <rect width="1200" height="800" fill="url(#tc-wall)" />
      <rect y="470" width="1200" height="330" fill="url(#tc-table)" />
      <polygon points="0,520 1200,430 1200,470 0,620" className="ss-wash-light" filter="url(#tc-soft)" />
      <ellipse cx="470" cy="610" rx="150" ry="22" className="ss-shadow" />
      <path d="M385 420 h170 v70 q0 110 -85 110 q-85 0 -85 -110 z" className="ss-shape-oat" />
      <path d="M555 450 h22 q38 0 38 36 q0 36 -42 36 h-20" fill="none" strokeWidth="16" className="ss-line-oat" />
      <ellipse cx="470" cy="420" rx="85" ry="11" className="ss-shape-mid" />
      <ellipse cx="760" cy="630" rx="150" ry="22" className="ss-shadow" />
      <path d="M675 440 h170 v70 q0 110 -85 110 q-85 0 -85 -110 z" className="ss-shape-sage" />
      <path d="M845 470 h22 q38 0 38 36 q0 36 -42 36 h-20" fill="none" strokeWidth="16" className="ss-line-sage" />
      <ellipse cx="760" cy="440" rx="85" ry="11" className="ss-shape-deep" />
    </svg>
  );
}

/** therapy/plant-sill: a leafy plant in a round pot on a sunlit sill. 4:5. */
export function PlantSillArt() {
  return (
    <svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" focusable="false" className="ss-art">
      <defs>
        <linearGradient id="ps-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="ss-stop-light-1" />
          <stop offset="1" className="ss-stop-wall-2" />
        </linearGradient>
        <linearGradient id="ps-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="ss-stop-light-1" />
          <stop offset="1" className="ss-stop-light-2" />
        </linearGradient>
        <filter id="ps-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <rect width="800" height="1000" fill="url(#ps-wall)" />
      <rect x="120" y="90" width="560" height="560" rx="6" fill="url(#ps-glow)" />
      <path d="M400 90 V650 M120 370 H680" className="ss-line-frame" fill="none" strokeWidth="9" />
      <rect x="80" y="650" width="640" height="34" className="ss-shape-oat" />
      <polygon points="150,684 650,684 720,1000 60,1000" className="ss-wash-light" filter="url(#ps-soft)" />
      <polygon points="680,150 800,60 800,500 680,600" className="ss-beam" filter="url(#ps-soft)" />
      <path d="M400 640 C400 540 380 470 330 410" fill="none" strokeWidth="9" strokeLinecap="round" className="ss-line-sage-deep" />
      <path d="M400 640 C400 520 430 450 500 390" fill="none" strokeWidth="9" strokeLinecap="round" className="ss-line-sage-deep" />
      <ellipse cx="320" cy="400" rx="64" ry="104" transform="rotate(-28 320 400)" className="ss-shape-sage" />
      <ellipse cx="510" cy="380" rx="60" ry="100" transform="rotate(30 510 380)" className="ss-shape-sage-deep" />
      <ellipse cx="402" cy="470" rx="56" ry="110" className="ss-shape-sage-mid" />
      <path d="M318 640 h164 v26 q0 8 -8 8 h-148 q-8 0 -8 -8 z" className="ss-shape-deep" />
      <path d="M326 560 h148 l-10 90 q-4 24 -28 24 h-72 q-24 0 -28 -24 z" className="ss-shape-oat" />
    </svg>
  );
}

/** therapy/quiet-path: a path curving into trees, morning haze. Shown 2:1. */
export function QuietPathArt() {
  return (
    <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" focusable="false" className="ss-art">
      <defs>
        <linearGradient id="qp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="ss-stop-light-2" />
          <stop offset="1" className="ss-stop-wall-1" />
        </linearGradient>
        <linearGradient id="qp-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="ss-stop-sage-1" />
          <stop offset="1" className="ss-stop-sage-2" />
        </linearGradient>
        <filter id="qp-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <rect width="1200" height="600" fill="url(#qp-sky)" />
      <ellipse cx="760" cy="230" rx="260" ry="160" className="ss-wash-light" filter="url(#qp-soft)" />
      <path d="M0 330 q120 -90 240 -20 q140 -120 300 -10 q130 -90 270 -10 q200 -90 390 20 V600 H0 Z" className="ss-shape-sage-mid" />
      <path d="M0 400 q200 -60 420 -10 q240 -70 460 0 q160 -40 320 10 V600 H0 Z" fill="url(#qp-ground)" />
      <path d="M520 600 C560 520 640 470 700 430 C740 404 760 396 770 392 C790 396 770 410 740 440 C690 490 700 540 760 600 Z" className="ss-shape-oat" />
      <polygon points="880,600 1010,600 1090,440 960,440" className="ss-wash-light-faint" filter="url(#qp-soft)" />
    </svg>
  );
}
