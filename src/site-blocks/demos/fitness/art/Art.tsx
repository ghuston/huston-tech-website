// The designed placeholders for the fitness demo's photo slots (docs/demos.md, "Photo slots"). Flat shapes in the demo's own
// palette (classes colored in fitness.css). Decorative: the slot hides them from assistive technology.

/** fitness/racks: two squat racks and a loaded bar. 4:5. */
export function Racks() {
  return (
    <svg viewBox="0 0 480 600" preserveAspectRatio="xMidYMid slice" focusable="false" className="lh-art">
      <rect width="480" height="600" className="lh-f-wall" />
      <rect y="470" width="480" height="130" className="lh-f-floor" />
      <rect x="70" y="90" width="26" height="400" className="lh-f-steel" />
      <rect x="384" y="90" width="26" height="400" className="lh-f-steel" />
      <rect x="50" y="470" width="66" height="16" className="lh-f-steel" />
      <rect x="364" y="470" width="66" height="16" className="lh-f-steel" />
      <rect x="96" y="190" width="40" height="10" className="lh-f-hot" />
      <rect x="344" y="190" width="40" height="10" className="lh-f-hot" />
      <rect x="40" y="184" width="400" height="12" className="lh-f-bar" />
      <rect x="22" y="150" width="20" height="80" className="lh-f-plate" />
      <rect x="438" y="150" width="20" height="80" className="lh-f-plate" />
      <rect x="6" y="166" width="16" height="48" className="lh-f-plate-2" />
      <rect x="458" y="166" width="16" height="48" className="lh-f-plate-2" />
      <rect x="150" y="300" width="180" height="170" className="lh-f-bench" />
      <rect x="130" y="470" width="220" height="10" className="lh-f-steel" />
    </svg>
  );
}

/** fitness/plates: plates stacked on a tree beside a chalk bowl. 4:5. */
export function Plates() {
  return (
    <svg viewBox="0 0 480 600" preserveAspectRatio="xMidYMid slice" focusable="false" className="lh-art">
      <rect width="480" height="600" className="lh-f-wall" />
      <rect y="480" width="480" height="120" className="lh-f-floor" />
      <rect x="226" y="120" width="28" height="360" className="lh-f-steel" />
      <circle cx="240" cy="190" r="104" className="lh-f-plate" />
      <circle cx="240" cy="190" r="84" className="lh-f-plate-2" />
      <circle cx="240" cy="190" r="16" className="lh-f-wall" />
      <circle cx="240" cy="190" r="64" className="lh-f-hot" />
      <circle cx="240" cy="190" r="16" className="lh-f-wall" />
      <circle cx="240" cy="380" r="84" className="lh-f-plate" />
      <circle cx="240" cy="380" r="62" className="lh-f-plate-2" />
      <circle cx="240" cy="380" r="14" className="lh-f-wall" />
      <ellipse cx="90" cy="480" rx="62" ry="18" className="lh-f-chalk-shadow" />
      <path d="M36 410 h108 l-14 70 h-80 z" className="lh-f-bar" />
      <ellipse cx="90" cy="410" rx="54" ry="14" className="lh-f-chalk" />
      <ellipse cx="400" cy="480" rx="50" ry="14" className="lh-f-chalk-shadow" />
      <ellipse cx="400" cy="468" rx="44" ry="12" className="lh-f-chalk" />
    </svg>
  );
}

/** fitness/floor: an empty floor, window light laid across it. 4:5. */
export function Floor() {
  return (
    <svg viewBox="0 0 480 600" preserveAspectRatio="xMidYMid slice" focusable="false" className="lh-art">
      <rect width="480" height="600" className="lh-f-wall" />
      <rect x="60" y="60" width="150" height="230" className="lh-f-window" />
      <rect x="270" y="60" width="150" height="230" className="lh-f-window" />
      <rect x="132" y="60" width="6" height="230" className="lh-f-wall" />
      <rect x="342" y="60" width="6" height="230" className="lh-f-wall" />
      <rect y="360" width="480" height="240" className="lh-f-floor" />
      <polygon points="60,360 210,360 330,600 100,600" className="lh-f-light" />
      <polygon points="270,360 420,360 520,600 340,600" className="lh-f-light" />
      <rect y="352" width="480" height="8" className="lh-f-steel" />
      <rect x="0" y="470" width="480" height="6" className="lh-f-hot" />
    </svg>
  );
}
