// The designed placeholders for the fitness demo's photo slots (docs/demos.md, "Photo slots"). Flat, cool, desaturated
// shapes (the colors are classes in fitness.css). Decorative: the slot hides them from assistive technology.

const SVG = { preserveAspectRatio: "xMidYMid slice", focusable: false, className: "lh-art" } as const;

/** fitness/hero-barbell: a loaded bar in a rack in a dim gym. 16:9. */
export function HeroBarbell() {
  return (
    <svg viewBox="0 0 1600 900" {...SVG}>
      <rect width="1600" height="900" className="lh-f-wall" />
      <rect y="640" width="1600" height="260" className="lh-f-floor" />
      <rect y="632" width="1600" height="10" className="lh-f-steel-2" />
      <polygon points="880,0 1180,0 1320,640 760,640" className="lh-f-light" />
      <rect x="980" y="120" width="44" height="520" className="lh-f-steel" />
      <rect x="1360" y="120" width="44" height="520" className="lh-f-steel" />
      <rect x="1024" y="330" width="60" height="14" className="lh-f-hot" />
      <rect x="1300" y="330" width="60" height="14" className="lh-f-hot" />
      <rect x="880" y="320" width="640" height="18" className="lh-f-bar" />
      <rect x="840" y="250" width="34" height="160" className="lh-f-plate" />
      <rect x="800" y="270" width="34" height="120" className="lh-f-plate-2" />
      <rect x="1526" y="250" width="34" height="160" className="lh-f-plate" />
      <rect x="1566" y="270" width="34" height="120" className="lh-f-plate-2" />
      <rect x="940" y="640" width="130" height="18" className="lh-f-steel" />
      <rect x="1320" y="640" width="130" height="18" className="lh-f-steel" />
    </svg>
  );
}

/** fitness/room-racks: two squat racks and a loaded bar. 4:5. */
export function Racks() {
  return (
    <svg viewBox="0 0 480 600" {...SVG}>
      <rect width="480" height="600" className="lh-f-wall" />
      <rect y="470" width="480" height="130" className="lh-f-floor" />
      <polygon points="120,0 360,0 420,470 60,470" className="lh-f-light" />
      <rect x="70" y="90" width="26" height="400" className="lh-f-steel" />
      <rect x="384" y="90" width="26" height="400" className="lh-f-steel" />
      <rect x="50" y="470" width="66" height="16" className="lh-f-steel-2" />
      <rect x="364" y="470" width="66" height="16" className="lh-f-steel-2" />
      <rect x="96" y="190" width="40" height="10" className="lh-f-hot" />
      <rect x="344" y="190" width="40" height="10" className="lh-f-hot" />
      <rect x="40" y="184" width="400" height="12" className="lh-f-bar" />
      <rect x="22" y="150" width="20" height="80" className="lh-f-plate" />
      <rect x="438" y="150" width="20" height="80" className="lh-f-plate" />
      <rect x="6" y="166" width="16" height="48" className="lh-f-plate-2" />
      <rect x="458" y="166" width="16" height="48" className="lh-f-plate-2" />
      <rect x="150" y="300" width="180" height="170" className="lh-f-bench" />
    </svg>
  );
}

/** fitness/room-chalk: a chalk bowl under two open hands drawn as flat blocks. 4:5. */
export function Chalk() {
  return (
    <svg viewBox="0 0 480 600" {...SVG}>
      <rect width="480" height="600" className="lh-f-wall" />
      <rect y="430" width="480" height="170" className="lh-f-floor" />
      <ellipse cx="240" cy="540" rx="170" ry="26" className="lh-f-chalk-shadow" />
      <path d="M90 400 h300 l-34 140 h-232 z" className="lh-f-steel-2" />
      <ellipse cx="240" cy="400" rx="150" ry="34" className="lh-f-chalk" />
      <ellipse cx="240" cy="394" rx="120" ry="22" className="lh-f-dust" />
      <path d="M96 250 q40 -90 100 -40 l30 100 q-70 40 -140 -10 z" className="lh-f-hand" />
      <path d="M384 250 q-40 -90 -100 -40 l-30 100 q70 40 140 -10 z" className="lh-f-hand" />
      <circle cx="170" cy="150" r="4" className="lh-f-chalk" />
      <circle cx="300" cy="120" r="3" className="lh-f-chalk" />
      <circle cx="240" cy="180" r="5" className="lh-f-chalk" />
      <circle cx="350" cy="190" r="3" className="lh-f-chalk" />
    </svg>
  );
}

/** fitness/room-plates: bumper plates stacked on a tree, in the plate colors. 4:5. */
export function Plates() {
  return (
    <svg viewBox="0 0 480 600" {...SVG}>
      <rect width="480" height="600" className="lh-f-wall" />
      <rect y="480" width="480" height="120" className="lh-f-floor" />
      <rect x="226" y="80" width="28" height="400" className="lh-f-steel" />
      <circle cx="240" cy="170" r="100" className="lh-f-p-green" />
      <circle cx="240" cy="170" r="70" className="lh-f-ring" />
      <circle cx="240" cy="170" r="16" className="lh-f-wall" />
      <circle cx="240" cy="360" r="100" className="lh-f-p-red" />
      <circle cx="240" cy="360" r="70" className="lh-f-ring" />
      <circle cx="240" cy="360" r="16" className="lh-f-wall" />
      <ellipse cx="84" cy="486" rx="64" ry="14" className="lh-f-chalk-shadow" />
      <circle cx="84" cy="430" r="56" className="lh-f-p-blue" />
      <circle cx="84" cy="430" r="12" className="lh-f-wall" />
      <ellipse cx="404" cy="494" rx="64" ry="14" className="lh-f-chalk-shadow" />
      <circle cx="404" cy="436" r="58" className="lh-f-p-yellow" />
      <circle cx="404" cy="436" r="12" className="lh-f-wall" />
    </svg>
  );
}

/** fitness/floor-dawn: an empty floor with early light laid across it. 20:9. */
export function FloorDawn() {
  return (
    <svg viewBox="0 0 2000 900" {...SVG}>
      <rect width="2000" height="900" className="lh-f-wall" />
      <rect x="140" y="80" width="260" height="330" className="lh-f-window" />
      <rect x="460" y="80" width="260" height="330" className="lh-f-window" />
      <rect x="780" y="80" width="260" height="330" className="lh-f-window" />
      <rect y="470" width="2000" height="430" className="lh-f-floor" />
      <polygon points="140,470 400,470 640,900 100,900" className="lh-f-light" />
      <polygon points="460,470 720,470 1100,900 560,900" className="lh-f-light" />
      <polygon points="780,470 1040,470 1560,900 1020,900" className="lh-f-light" />
      <rect y="462" width="2000" height="10" className="lh-f-steel-2" />
      <rect x="0" y="690" width="2000" height="8" className="lh-f-hot" />
      <rect x="1500" y="220" width="30" height="250" className="lh-f-steel" />
      <rect x="1780" y="220" width="30" height="250" className="lh-f-steel" />
      <rect x="1480" y="270" width="350" height="12" className="lh-f-bar" />
    </svg>
  );
}
