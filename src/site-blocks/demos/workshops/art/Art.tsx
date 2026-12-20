// The designed placeholders for Overprint Studio's photo slots (docs/demos.md, "Photo slots"): two-ink prints in the palette,
// with halftone dots and the overlap in violet. Colors are classes in workshops.css. Decorative: the slot hides them.

const SVG = { preserveAspectRatio: "xMidYMid slice", focusable: false, className: "op-art" } as const;

/** A row of numbers for the repeated shapes below. */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Halftone dots in one ink; `id` must be unique on the page. */
function Dots({ id, ink, size = 16, radius = 3.4 }: { id: string; ink: string; size?: number; radius?: number }) {
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <circle cx={size / 2} cy={size / 2} r={radius} className={ink} />
    </pattern>
  );
}

/** workshops/hero-ink: a brayer rolling pink and blue ink out on a glass slab. 4:3. */
export function HeroInk() {
  return (
    <svg viewBox="0 0 1200 900" {...SVG}>
      <defs>
        <Dots id="op-ht-hero-a" ink="op-a-pink" size={18} radius={4.6} />
        <Dots id="op-ht-hero-b" ink="op-a-ink" size={18} radius={3.2} />
        <clipPath id="op-clip-hero">
          <rect x="430" y="610" width="560" height="120" rx="14" />
        </clipPath>
      </defs>
      <rect width="1200" height="900" className="op-a-stock" />
      <rect x="0" y="0" width="560" height="330" fill="url(#op-ht-hero-a)" />
      <rect x="720" y="560" width="480" height="340" fill="url(#op-ht-hero-b)" />
      <rect x="110" y="480" width="980" height="330" rx="22" className="op-a-paper op-a-line" />
      <rect x="150" y="780" width="900" height="14" rx="7" className="op-a-soft-fill" />
      <rect x="200" y="540" width="520" height="160" rx="14" className="op-a-pink" />
      <rect x="430" y="610" width="560" height="120" rx="14" className="op-a-ink" />
      <rect x="200" y="540" width="520" height="160" rx="14" className="op-a-violet" clipPath="url(#op-clip-hero)" />
      <path d="M200 700 q 60 36 150 28" className="op-a-none op-a-stroke-pink" />
      <rect x="320" y="372" width="400" height="124" rx="62" className="op-a-ink" />
      <rect x="352" y="388" width="340" height="26" rx="13" className="op-a-shine" />
      <rect x="352" y="462" width="340" height="24" rx="12" className="op-a-pink" />
      <path d="M336 420 L296 270 M704 420 L744 270" className="op-a-arm" />
      <rect x="262" y="212" width="520" height="78" rx="39" className="op-a-pink op-a-line" />
      <rect x="300" y="232" width="150" height="14" rx="7" className="op-a-shine" />
      <circle cx="930" cy="250" r="84" className="op-a-violet" />
      <circle cx="990" cy="296" r="84" className="op-a-ink" opacity="0.9" />
    </svg>
  );
}

/** The four class tickets' placeholders, in the order of the classes. */
export function ClassPhotoArt({ index }: { index: number }) {
  if (index === 1) return <LetterpressArt />;
  if (index === 2) return <ScreenArt />;
  if (index === 3) return <ZineArt />;
  return <LinocutArt />;
}

/** workshops/linocut: a carved lino block, its gouge and the print it made, a little out of register. 4:3. */
export function LinocutArt() {
  const rays = range(12);
  return (
    <svg viewBox="0 0 1200 900" {...SVG}>
      <defs>
        <Dots id="op-ht-lino" ink="op-a-pink" size={20} radius={5} />
      </defs>
      <rect width="1200" height="900" className="op-a-paper" />
      <rect x="0" y="560" width="1200" height="340" fill="url(#op-ht-lino)" opacity="0.55" />
      <g transform="translate(40 60)">
        <rect x="90" y="90" width="520" height="520" rx="18" className="op-a-pink" />
        <g transform="translate(350 350)" className="op-a-carve">
          <circle r="96" className="op-a-none" strokeWidth="26" />
          {rays.map((i) => (
            <line key={i} x1="0" y1="-150" x2="0" y2="-236" transform={`rotate(${i * 30})`} />
          ))}
        </g>
      </g>
      <rect x="660" y="260" width="420" height="420" className="op-a-paper op-a-line" />
      <g transform="translate(870 470) scale(-0.78 0.78)" className="op-a-print-pink">
        <circle r="96" className="op-a-none" strokeWidth="26" />
        {rays.map((i) => (
          <line key={i} x1="0" y1="-150" x2="0" y2="-236" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <g transform="translate(860 462) scale(-0.78 0.78)" className="op-a-print-ink">
        <circle r="96" className="op-a-none" strokeWidth="26" />
        {rays.map((i) => (
          <line key={i} x1="0" y1="-150" x2="0" y2="-236" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <g transform="translate(330 790) rotate(-24)">
        <rect x="0" y="0" width="300" height="64" rx="32" className="op-a-ink" />
        <rect x="290" y="14" width="190" height="36" className="op-a-soft-fill" />
        <path d="M480 14 L560 32 L480 50 Z" className="op-a-soft-fill" />
        <rect x="24" y="12" width="200" height="12" rx="6" className="op-a-shine" />
      </g>
      <path d="M180 760 q 40 -50 84 -10 q -30 30 -84 10 Z" className="op-a-pink" />
      <path d="M268 806 q 28 -34 60 -6 q -24 22 -60 6 Z" className="op-a-violet" />
    </svg>
  );
}

const GLYPHS: readonly string[] = [
  "M0 0 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0", // O
  "M-26 -36 L0 40 L26 -36", // V
  "M24 -36 H-20 V36 H24 M-20 0 H16", // E
  "M-20 40 V-36 H6 a22 22 0 0 1 0 44 H-20 M4 8 L24 40", // R
  "M-20 40 V-36 H6 a22 22 0 0 1 0 44 H-20", // P
  "M-20 40 V-36 H6 a22 22 0 0 1 0 44 H-20 M4 8 L24 40", // R
  "M0 -36 V36", // I
  "M-22 40 V-36 L22 36 V-36", // N
  "M-28 -36 H28 M0 -36 V40", // T
];

/** workshops/letterpress: nine blocks of type and the card they print, in two inks. 4:3. */
export function LetterpressArt() {
  return (
    <svg viewBox="0 0 1200 900" {...SVG}>
      <defs>
        <Dots id="op-ht-lp" ink="op-a-ink" size={18} radius={3} />
      </defs>
      <rect width="1200" height="900" className="op-a-stock" />
      <rect x="0" y="0" width="420" height="260" fill="url(#op-ht-lp)" opacity="0.5" />
      <rect x="90" y="150" width="560" height="600" rx="14" className="op-a-ink" />
      <rect x="110" y="170" width="520" height="560" rx="8" className="op-a-soft-fill" />
      {range(9).map((i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        return (
          <g key={i} transform={`translate(${130 + col * 170} ${190 + row * 180})`}>
            <rect width="160" height="170" rx="6" className="op-a-ink" />
            <rect y="146" width="160" height="24" className="op-a-violet" />
            <g transform="translate(80 76) scale(-1 1)" className="op-a-glyph">
              <path d={GLYPHS[i]} />
            </g>
          </g>
        );
      })}
      <g transform="translate(900 450) rotate(5)">
        <rect x="-190" y="-250" width="380" height="500" className="op-a-paper op-a-line" />
        <g transform="translate(14 10)" className="op-a-print-pink">
          <path d="M-26 0 m-62 0 a62 62 0 1 0 124 0 a62 62 0 1 0 -124 0 M40 90 V-90 H96 a42 42 0 0 1 0 84 H40" transform="translate(-30 0)" />
        </g>
        <g className="op-a-print-ink">
          <path d="M-26 0 m-62 0 a62 62 0 1 0 124 0 a62 62 0 1 0 -124 0 M40 90 V-90 H96 a42 42 0 0 1 0 84 H40" transform="translate(-30 0)" />
        </g>
        <rect x="-130" y="150" width="260" height="10" rx="5" className="op-a-ink" />
        <rect x="-90" y="176" width="180" height="10" rx="5" className="op-a-pink" />
      </g>
    </svg>
  );
}

/** workshops/screen: a screen frame with a squeegee and the tote it printed. 4:3. */
export function ScreenArt() {
  return (
    <svg viewBox="0 0 1200 900" {...SVG}>
      <defs>
        <Dots id="op-ht-screen" ink="op-a-pink" size={20} radius={5} />
        <pattern id="op-mesh" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 0 H14 M0 0 V14" className="op-a-mesh" />
        </pattern>
        <clipPath id="op-clip-tote">
          <circle cx="360" cy="560" r="120" />
        </clipPath>
      </defs>
      <rect width="1200" height="900" className="op-a-paper" />
      <rect x="640" y="0" width="560" height="900" fill="url(#op-ht-screen)" opacity="0.45" />
      <path d="M260 330 V240 a100 100 0 0 1 200 0 V330 M220 330 V260" className="op-a-none op-a-stroke-ink" />
      <rect x="160" y="320" width="400" height="470" rx="14" className="op-a-stock op-a-line" />
      <circle cx="400" cy="560" r="120" className="op-a-pink" />
      <circle cx="360" cy="560" r="120" className="op-a-ink" />
      <circle cx="400" cy="560" r="120" className="op-a-violet" clipPath="url(#op-clip-tote)" />
      <rect x="215" y="700" width="290" height="14" rx="7" className="op-a-ink" />
      <g transform="translate(850 460) rotate(7)">
        <rect x="-230" y="-290" width="460" height="580" rx="12" className="op-a-paper" />
        <rect x="-210" y="-270" width="420" height="540" fill="url(#op-mesh)" />
        <rect x="-230" y="-290" width="460" height="580" rx="12" className="op-a-frame" />
        <rect x="-180" y="-60" width="360" height="52" rx="26" className="op-a-pink" />
        <path d="M-120 -34 H120" className="op-a-none op-a-stroke-violet" />
      </g>
      <g transform="translate(850 150) rotate(7)">
        <rect x="-170" y="-34" width="340" height="68" rx="34" className="op-a-ink" />
        <rect x="-150" y="-18" width="200" height="12" rx="6" className="op-a-shine" />
        <rect x="-160" y="26" width="320" height="20" className="op-a-soft-fill" />
      </g>
    </svg>
  );
}

/** workshops/zine: an open eight-page zine, its pages halftoned in two inks, on the riso drum's output. 4:3. */
export function ZineArt() {
  return (
    <svg viewBox="0 0 1200 900" {...SVG}>
      <defs>
        <Dots id="op-ht-zine-a" ink="op-a-pink" size={16} radius={5.2} />
        <Dots id="op-ht-zine-b" ink="op-a-ink" size={16} radius={3.6} />
        <clipPath id="op-clip-zine">
          <rect x="220" y="320" width="300" height="300" rx="8" />
        </clipPath>
      </defs>
      <rect width="1200" height="900" className="op-a-stock" />
      <rect x="0" y="0" width="1200" height="260" fill="url(#op-ht-zine-b)" opacity="0.28" />
      <g transform="translate(600 480) rotate(-4)">
        <rect x="-420" y="-300" width="410" height="580" rx="10" className="op-a-paper op-a-line" />
        <rect x="10" y="-300" width="410" height="580" rx="10" className="op-a-paper op-a-line" />
        <rect x="-2" y="-300" width="4" height="580" className="op-a-ink" />
      </g>
      <g transform="translate(600 480) rotate(-4)">
        <rect x="-380" y="-250" width="330" height="250" rx="6" fill="url(#op-ht-zine-a)" />
        <circle cx="-215" cy="-125" r="86" className="op-a-ink" opacity="0.92" />
        <circle cx="-180" cy="-125" r="86" className="op-a-pink" opacity="0.7" />
        {range(5).map((i) => (
          <rect key={i} x="-380" y={40 + i * 36} width={i === 4 ? 180 : 320} height="14" rx="7" className={i === 0 ? "op-a-ink" : "op-a-soft-fill"} />
        ))}
        <rect x="50" y="-250" width="330" height="40" rx="6" className="op-a-ink" />
        <rect x="50" y="-190" width="330" height="190" rx="6" fill="url(#op-ht-zine-b)" />
        <rect x="120" y="-160" width="190" height="130" rx="6" className="op-a-violet" opacity="0.85" />
        {range(5).map((i) => (
          <rect key={i} x="50" y={40 + i * 36} width={i === 3 ? 220 : 320} height="14" rx="7" className={i === 0 ? "op-a-pink" : "op-a-soft-fill"} />
        ))}
      </g>
      <circle cx="1030" cy="190" r="110" className="op-a-ink" />
      <circle cx="1030" cy="190" r="70" className="op-a-stock" />
      <circle cx="1030" cy="190" r="30" className="op-a-pink" />
      <rect x="170" y="780" width="860" height="30" rx="15" className="op-a-violet" opacity="0.35" />
    </svg>
  );
}

/** workshops/studio: the print room, with its drying rack, a hand press, window light and a long work table. 16:9. */
export function StudioRoom() {
  return (
    <svg viewBox="0 0 1600 900" {...SVG}>
      <defs>
        <Dots id="op-ht-room" ink="op-a-violet" size={20} radius={3.4} />
        <Dots id="op-ht-room-p" ink="op-a-pink" size={22} radius={5.4} />
      </defs>
      <rect width="1600" height="900" className="op-a-stock" />
      <rect x="0" y="0" width="520" height="620" fill="url(#op-ht-room-p)" opacity="0.45" />
      <rect x="0" y="640" width="1600" height="260" className="op-a-paper" />
      <rect x="0" y="640" width="1600" height="260" fill="url(#op-ht-room)" opacity="0.28" />
      <rect x="0" y="630" width="1600" height="12" className="op-a-ink" />
      <rect x="150" y="90" width="400" height="380" rx="8" className="op-a-paper op-a-frame" />
      <path d="M350 90 V470 M150 280 H550" className="op-a-none op-a-stroke-ink" />
      <polygon points="150,470 550,470 760,880 330,880" className="op-a-light" />
      <g>
        <rect x="640" y="110" width="150" height="190" className="op-a-paper op-a-line" />
        <circle cx="715" cy="205" r="46" className="op-a-pink" />
        <circle cx="740" cy="215" r="46" className="op-a-ink" opacity="0.9" />
        <rect x="830" y="140" width="150" height="150" className="op-a-paper op-a-line" />
        <rect x="855" y="165" width="100" height="100" className="op-a-violet" />
        <rect x="870" y="180" width="70" height="70" className="op-a-pink" />
        <rect x="640" y="330" width="340" height="14" rx="7" className="op-a-ink" />
      </g>
      <g>
        <rect x="1060" y="100" width="22" height="550" className="op-a-ink" />
        <rect x="1500" y="100" width="22" height="550" className="op-a-ink" />
        {range(4).map((row) => (
          <g key={row}>
            <rect x="1060" y={160 + row * 128} width="462" height="10" className="op-a-ink" />
            {range(5).map((i) => (
              <rect
                key={i}
                x={1094 + i * 84}
                y={170 + row * 128}
                width="66"
                height="96"
                rx="3"
                className={(i + row) % 3 === 0 ? "op-a-pink op-a-line" : (i + row) % 3 === 1 ? "op-a-paper op-a-line" : "op-a-violet op-a-line"}
              />
            ))}
          </g>
        ))}
      </g>
      <rect x="470" y="570" width="520" height="34" rx="6" className="op-a-ink" />
      <rect x="510" y="604" width="26" height="150" className="op-a-ink" />
      <rect x="924" y="604" width="26" height="150" className="op-a-ink" />
      <rect x="540" y="528" width="180" height="42" rx="4" className="op-a-paper op-a-line" />
      <rect x="552" y="506" width="156" height="24" rx="4" className="op-a-pink" />
      <rect x="760" y="478" width="96" height="92" rx="14" className="op-a-pink op-a-line" />
      <rect x="792" y="448" width="32" height="36" rx="6" className="op-a-ink" />
      <rect x="880" y="500" width="86" height="70" rx="12" className="op-a-ink" />
      <rect x="896" y="516" width="54" height="12" rx="6" className="op-a-shine" />
      <g transform="translate(250 560)">
        <rect x="-90" y="180" width="180" height="26" rx="6" className="op-a-ink" />
        <rect x="-18" y="-40" width="36" height="226" className="op-a-ink" />
        <circle cx="0" cy="40" r="84" className="op-a-violet" />
        <circle cx="0" cy="40" r="58" className="op-a-stock" />
        <circle cx="0" cy="40" r="14" className="op-a-ink" />
        <path d="M0 40 L50 -4 M0 40 L-50 84 M0 40 L-4 98 M0 40 L4 -18" className="op-a-arm" />
        <rect x="-62" y="-54" width="124" height="26" rx="13" className="op-a-pink op-a-line" />
      </g>
    </svg>
  );
}
