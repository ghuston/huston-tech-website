// The designed placeholders for the Harbor & Oak demo's photo slots (docs/demos.md, "Photo slots"). Flat shapes in the
// demo's palette, drawn with classes whose colors are tokens in home-services.css. Decorative: the slot hides them from
// assistive technology, and a real photo replaces them.
import type { ReactNode } from "react";

function Svg({ children, label, square = false, align = "xMidYMid" }: { children: ReactNode; label: string; square?: boolean; align?: string }) {
  return (
    <svg viewBox={square ? "0 0 640 640" : "0 0 960 640"} preserveAspectRatio={`${align} slice`} focusable="false" className="hs-art" data-art={label}>
      {children}
    </svg>
  );
}

const TONES = ["hs-f-oak-a", "hs-f-oak-b", "hs-f-oak-c", "hs-f-oak-d"] as const;

/** Plank rows with staggered joints and a little grain. `top` is where the floor starts. */
function Planks({ top, rowHeight = 64 }: { top: number; rowHeight?: number }) {
  const rows = Math.ceil((640 - top) / rowHeight);
  const out: ReactNode[] = [];
  for (let r = 0; r < rows; r += 1) {
    const y = top + r * rowHeight;
    const width = 300 + ((r * 53) % 90);
    const offset = -((r * 137) % width);
    for (let x = offset, i = 0; x < 960; x += width, i += 1) {
      const tone = TONES[(r * 3 + i * 2 + (r % 2)) % TONES.length] ?? "hs-f-oak-a";
      out.push(<rect key={`${r}-${i}`} x={x + 1.5} y={y + 1.5} width={width - 3} height={rowHeight - 3} rx="2" className={tone} />);
      out.push(
        <path
          key={`g-${r}-${i}`}
          d={`M${x + 24} ${y + rowHeight * 0.35} q${width * 0.25} -9 ${width * 0.5} 0 t${width * 0.4} 2`}
          fill="none"
          strokeWidth="2"
          className="hs-s-grain"
        />,
      );
    }
  }
  return <>{out}</>;
}

/** hero/floors: oak planks laid on the diagonal of a sunny room corner. 3:2. */
export function FloorsClose() {
  return (
    <Svg label="floors-close">
      <rect width="960" height="640" className="hs-f-cream-deep" />
      <Planks top={0} rowHeight={80} />
      <polygon points="0,0 380,0 0,330" className="hs-f-sun" />
      <rect x="0" y="560" width="960" height="80" className="hs-f-cream" />
      <rect x="0" y="548" width="960" height="12" className="hs-f-oak-deep" />
      <ellipse cx="760" cy="300" rx="190" ry="110" className="hs-f-green" />
      <ellipse cx="760" cy="300" rx="150" ry="80" className="hs-f-green-deep" />
    </Svg>
  );
}

/** hero/kitchens: slate green shaker cabinet fronts under an oak counter. 3:2. */
export function KitchensClose() {
  const door = (x: number, y: number, w: number, h: number, key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={w} height={h} rx="6" className="hs-f-green" />
      <rect x={x + 16} y={y + 16} width={w - 32} height={h - 32} rx="3" className="hs-f-green-deep" />
      <rect x={x + 22} y={y + 22} width={w - 44} height={h - 44} rx="2" className="hs-f-green" />
    </g>
  );
  return (
    <Svg label="kitchens-close">
      <rect width="960" height="640" className="hs-f-cream" />
      {Array.from({ length: 8 }, (_, r) =>
        Array.from({ length: 12 }, (_, c) => (
          <rect key={`${r}-${c}`} x={c * 80 + (r % 2) * 40 - 40} y={r * 30} width="78" height="28" rx="2" className="hs-f-tile" />
        )),
      )}
      {door(60, 40, 260, 230, "u1")}
      {door(340, 40, 260, 230, "u2")}
      <rect x="640" y="30" width="260" height="250" className="hs-f-oak-deep" />
      <rect x="656" y="46" width="228" height="218" className="hs-f-cream" />
      <rect x="0" y="330" width="960" height="30" className="hs-f-oak-b" />
      <rect x="0" y="360" width="960" height="14" className="hs-f-oak-deep" />
      {door(40, 374, 280, 266, "l1")}
      {door(340, 374, 280, 266, "l2")}
      {door(640, 374, 280, 266, "l3")}
      {[180, 480, 780].map((x) => (
        <rect key={x} x={x - 40} y="396" width="80" height="10" rx="5" className="hs-f-brass" />
      ))}
      <circle cx="770" cy="300" r="22" className="hs-f-brass" />
    </Svg>
  );
}

/** hero/baths: subway tile, a tub and an oak vanity with a round mirror. 3:2. */
export function BathsClose() {
  return (
    <Svg label="baths-close">
      <rect width="960" height="640" className="hs-f-tile" />
      {Array.from({ length: 12 }, (_, r) =>
        Array.from({ length: 11 }, (_, c) => (
          <rect key={`${r}-${c}`} x={c * 92 + (r % 2) * 46 - 46} y={r * 54} width="90" height="52" rx="3" className="hs-f-tile-lit" />
        )),
      )}
      <rect x="0" y="470" width="960" height="170" className="hs-f-green" />
      <rect x="40" y="330" width="440" height="190" rx="40" className="hs-f-cream" />
      <rect x="64" y="350" width="392" height="150" rx="30" className="hs-f-tile" />
      <rect x="120" y="250" width="14" height="90" className="hs-f-brass" />
      <rect x="110" y="240" width="60" height="14" rx="7" className="hs-f-brass" />
      <circle cx="750" cy="170" r="110" className="hs-f-oak-deep" />
      <circle cx="750" cy="170" r="96" className="hs-f-cream" />
      <path d="M690 120 q60 -40 120 10" fill="none" strokeWidth="8" className="hs-s-sun" />
      <rect x="590" y="330" width="320" height="220" rx="10" className="hs-f-oak-b" />
      <rect x="600" y="340" width="145" height="200" rx="6" className="hs-f-oak-a" />
      <rect x="755" y="340" width="145" height="200" rx="6" className="hs-f-oak-a" />
      <rect x="570" y="310" width="360" height="26" rx="8" className="hs-f-cream" />
      <ellipse cx="750" cy="312" rx="62" ry="14" className="hs-f-tile" />
      <circle cx="750" cy="290" r="9" className="hs-f-brass" />
    </Svg>
  );
}

/** rooms/floors: a living room with a window and a rug on oak planks. 3:2. */
export function FloorsRoom() {
  return (
    <Svg label="floors-room" align="xMinYMid">
      <rect width="960" height="640" className="hs-f-cream-deep" />
      <rect x="560" y="60" width="300" height="280" className="hs-f-oak-deep" />
      <rect x="574" y="74" width="132" height="252" className="hs-f-sun" />
      <rect x="720" y="74" width="126" height="252" className="hs-f-sun" />
      <rect x="0" y="340" width="960" height="16" className="hs-f-cream" />
      <Planks top={356} rowHeight={48} />
      <polygon points="560,356 700,356 520,640 330,640" className="hs-f-sun-soft" />
      <rect x="80" y="170" width="360" height="130" rx="40" className="hs-f-green" />
      <rect x="60" y="250" width="400" height="90" rx="30" className="hs-f-green-deep" />
      <rect x="100" y="334" width="14" height="30" className="hs-f-oak-deep" />
      <rect x="420" y="334" width="14" height="30" className="hs-f-oak-deep" />
      <ellipse cx="330" cy="520" rx="260" ry="62" className="hs-f-cream" />
      <ellipse cx="330" cy="520" rx="220" ry="46" className="hs-f-cream-deep" />
    </Svg>
  );
}

/** rooms/kitchens: an island with two stools under pendant lights. 3:2. */
export function KitchensRoom() {
  return (
    <Svg label="kitchens-room">
      <rect width="960" height="640" className="hs-f-cream" />
      <rect y="440" width="960" height="200" className="hs-f-oak-c" />
      <rect x="40" y="90" width="880" height="14" className="hs-f-green-deep" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={60 + i * 220} y="104" width="200" height="200" rx="6" className="hs-f-green" />
          <rect x={76 + i * 220} y="120" width="168" height="168" rx="3" className="hs-f-green-deep" />
        </g>
      ))}
      <rect x="40" y="330" width="880" height="26" className="hs-f-oak-b" />
      <rect x="40" y="356" width="880" height="100" className="hs-f-green" />
      <rect x="170" y="440" width="620" height="22" rx="4" className="hs-f-cream" />
      <rect x="170" y="462" width="620" height="140" rx="6" className="hs-f-green-deep" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={200 + i * 200} y="482" width="180" height="100" rx="4" className="hs-f-green" />
      ))}
      {[300, 660].map((x) => (
        <g key={x}>
          <rect x={x - 38} y="388" width="76" height="14" rx="7" className="hs-f-brass" />
          <rect x={x - 5} y="402" width="10" height="50" className="hs-f-oak-deep" />
        </g>
      ))}
      {[330, 480, 630].map((x) => (
        <g key={x}>
          <rect x={x - 1.5} y="0" width="3" height="170" className="hs-f-oak-deep" />
          <path d={`M${x - 46} 220 q46 -90 92 0 z`} className="hs-f-brass" />
        </g>
      ))}
    </Svg>
  );
}

/** rooms/baths: a walk-in shower with glass, a niche and a bench. 3:2. */
export function BathsRoom() {
  return (
    <Svg label="baths-room">
      <rect width="960" height="640" className="hs-f-cream-deep" />
      <rect x="360" y="40" width="520" height="560" className="hs-f-tile" />
      {Array.from({ length: 10 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => (
          <rect key={`${r}-${c}`} x={364 + c * 88 + (r % 2) * 44 - 44} y={44 + r * 56} width="86" height="54" rx="3" className="hs-f-tile-lit" />
        )),
      )}
      <rect x="560" y="150" width="200" height="110" rx="4" className="hs-f-green" />
      <rect x="572" y="162" width="176" height="86" className="hs-f-green-deep" />
      <rect x="360" y="470" width="520" height="40" className="hs-f-oak-b" />
      <rect x="342" y="30" width="548" height="582" rx="6" fill="none" strokeWidth="10" className="hs-s-glass" />
      <rect x="418" y="60" width="12" height="130" className="hs-f-brass" />
      <circle cx="424" cy="60" r="34" className="hs-f-brass" />
      <rect x="0" y="560" width="960" height="80" className="hs-f-green" />
      <rect x="40" y="380" width="250" height="180" rx="8" className="hs-f-oak-b" />
      <rect x="52" y="392" width="226" height="156" rx="4" className="hs-f-oak-a" />
      <ellipse cx="165" cy="360" rx="100" ry="24" className="hs-f-cream" />
      <rect x="40" y="90" width="250" height="250" rx="125" className="hs-f-oak-deep" />
      <rect x="52" y="102" width="226" height="226" rx="113" className="hs-f-cream" />
    </Svg>
  );
}

/** showroom/samples: a sample board of wood, tile, stone and paint chips. 16:9 source. */
export function SampleBoard() {
  const chips = [
    ["hs-f-oak-a", 0],
    ["hs-f-oak-b", 1],
    ["hs-f-oak-c", 2],
    ["hs-f-oak-d", 3],
  ] as const;
  return (
    <Svg label="sample-board">
      <rect width="960" height="640" className="hs-f-oak-deep" />
      <rect x="0" y="0" width="960" height="640" className="hs-f-oak-board" />
      {chips.map(([tone, i]) => (
        <g key={i} transform={`rotate(${i % 2 === 0 ? -3 : 2.5} ${140 + i * 150} 200)`}>
          <rect x={60 + i * 150} y="90" width="124" height="420" rx="4" className={tone} />
          <path d={`M${72 + i * 150} 150 q50 -16 100 0 M${72 + i * 150} 260 q50 14 100 0 M${72 + i * 150} 370 q50 -12 100 4`} fill="none" strokeWidth="3" className="hs-s-grain" />
        </g>
      ))}
      <rect x="690" y="90" width="190" height="190" rx="4" className="hs-f-tile-lit" />
      <path d="M690 185 H880 M785 90 V280" strokeWidth="6" className="hs-s-grout" />
      <rect x="690" y="300" width="190" height="100" rx="4" className="hs-f-green" />
      <rect x="690" y="410" width="90" height="100" rx="4" className="hs-f-brass" />
      <rect x="790" y="410" width="90" height="100" rx="4" className="hs-f-cream" />
      <rect x="60" y="540" width="820" height="40" rx="4" className="hs-f-cream" />
    </Svg>
  );
}

/** hero/kitchen: a bright finished kitchen, oak counters, a green island, a window and pendants. 3:2. */
export function HeroKitchen() {
  return (
    <Svg label="hero-kitchen">
      <rect width="960" height="640" className="hs-f-cream" />
      <rect x="560" y="50" width="330" height="300" rx="6" className="hs-f-oak-deep" />
      <rect x="576" y="66" width="298" height="268" className="hs-f-sun" />
      <path d="M725 66 V334 M576 200 H874" strokeWidth="8" className="hs-s-cream" fill="none" />
      <rect x="40" y="70" width="460" height="14" className="hs-f-oak-b" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={50 + i * 150} y="84" width="140" height="170" rx="5" className="hs-f-cream-deep" />
          <rect x={62 + i * 150} y="96" width="116" height="146" rx="3" className="hs-f-cream" />
          <circle cx={170 + i * 150} cy="176" r="6" className="hs-f-brass" />
        </g>
      ))}
      <rect x="0" y="350" width="960" height="16" className="hs-f-oak-a" />
      <rect y="366" width="960" height="274" className="hs-f-oak-c" />
      <polygon points="460,366 640,366 420,640 160,640" className="hs-f-sun-soft" />
      <rect x="40" y="330" width="500" height="28" className="hs-f-oak-d" />
      <rect x="40" y="358" width="500" height="150" className="hs-f-green" />
      <rect x="56" y="374" width="220" height="118" rx="3" className="hs-f-green-deep" />
      <rect x="300" y="374" width="224" height="118" rx="3" className="hs-f-green-deep" />
      <rect x="140" y="400" width="60" height="9" rx="4.5" className="hs-f-brass" />
      <rect x="360" y="400" width="60" height="9" rx="4.5" className="hs-f-brass" />
      <rect x="250" y="440" width="640" height="34" rx="8" className="hs-f-oak-d" />
      <rect x="270" y="474" width="600" height="166" className="hs-f-green" />
      <rect x="290" y="494" width="560" height="130" rx="4" className="hs-f-green-deep" />
      {[430, 580, 730].map((x) => (
        <g key={x}>
          <rect x={x - 1.5} y="0" width="3" height="190" className="hs-f-oak-deep" />
          <path d={`M${x - 42} 250 q42 -86 84 0 z`} className="hs-f-brass" />
        </g>
      ))}
    </Svg>
  );
}

/** detail/hardware: brass pulls on a painted green door. 1:1. */
export function HardwareDetail() {
  return (
    <Svg label="detail-hardware" square>
      <rect width="640" height="640" className="hs-f-green" />
      <rect x="60" y="60" width="520" height="520" rx="6" className="hs-f-green-deep" />
      <rect x="84" y="84" width="472" height="472" rx="3" className="hs-f-green" />
      <polygon points="0,0 360,0 0,360" className="hs-f-sun-soft" />
      <rect x="150" y="280" width="340" height="26" rx="13" className="hs-f-brass" />
      <rect x="170" y="300" width="22" height="46" className="hs-f-brass" />
      <rect x="448" y="300" width="22" height="46" className="hs-f-brass" />
      <rect x="150" y="318" width="340" height="12" rx="6" className="hs-f-oak-deep" opacity="0.25" />
    </Svg>
  );
}

/** detail/tile: tile laid in a herringbone. 1:1. */
export function TileDetail() {
  const tiles: ReactNode[] = [];
  for (let r = 0; r < 12; r += 1) {
    for (let c = 0; c < 12; c += 1) {
      const x = c * 60;
      const y = r * 60;
      const flip = (r + c) % 2 === 0;
      tiles.push(
        <rect key={`${r}-${c}`} x={flip ? x + 2 : x + 8} y={flip ? y + 8 : y + 2} width={flip ? 56 : 44} height={flip ? 44 : 56} rx="2" className={(r * 5 + c * 3) % 4 === 0 ? "hs-f-tile-lit" : "hs-f-tile"} />,
      );
    }
  }
  return (
    <Svg label="detail-tile" square>
      <rect width="640" height="640" className="hs-f-cream-deep" />
      {tiles}
      <polygon points="640,640 640,260 260,640" className="hs-f-sun-soft" />
    </Svg>
  );
}

/** detail/floor: freshly sanded planks catching the light. 1:1. */
export function FloorDetail() {
  return (
    <Svg label="detail-floor" square>
      <rect width="640" height="640" className="hs-f-oak-d" />
      <Planks top={0} rowHeight={91} />
      <polygon points="0,640 0,180 460,640" className="hs-f-sun" />
      <polygon points="640,0 640,160 420,0" className="hs-f-sun-soft" />
    </Svg>
  );
}

/** detail/vanity: an oak vanity with a round mirror over tile. 1:1. */
export function VanityDetail() {
  return (
    <Svg label="detail-vanity" square>
      <rect width="640" height="640" className="hs-f-tile" />
      {Array.from({ length: 11 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => (
          <rect key={`${r}-${c}`} x={c * 84 + (r % 2) * 42 - 42} y={r * 58} width="82" height="56" rx="3" className="hs-f-tile-lit" />
        )),
      )}
      <circle cx="320" cy="210" r="150" className="hs-f-brass" />
      <circle cx="320" cy="210" r="134" className="hs-f-cream" />
      <path d="M230 150 q90 -70 180 12" fill="none" strokeWidth="10" className="hs-s-sun" />
      <rect x="90" y="400" width="460" height="30" rx="8" className="hs-f-cream" />
      <rect x="110" y="430" width="420" height="210" className="hs-f-oak-b" />
      <rect x="124" y="444" width="190" height="196" rx="4" className="hs-f-oak-a" />
      <rect x="326" y="444" width="190" height="196" rx="4" className="hs-f-oak-a" />
      <circle cx="294" cy="480" r="9" className="hs-f-brass" />
      <circle cx="346" cy="480" r="9" className="hs-f-brass" />
      <ellipse cx="320" cy="396" rx="70" ry="16" className="hs-f-tile" />
      <rect x="312" y="350" width="16" height="44" className="hs-f-brass" />
    </Svg>
  );
}
