// The designed placeholders for the bakery demo's photo slots (docs/demos.md, "Photo slots"): flat crate-label drawings in
// butter, green, orange and rye. The colors are classes in bakery.css (nr-a-* fills, nr-st-* strokes). Decorative: the slot
// hides them from assistive technology.

const SVG = { preserveAspectRatio: "xMidYMid slice", focusable: false, className: "nr-art" } as const;

/** A butter croissant lying on its side, drawn around (0, 0), about 200 wide. */
function Croissant({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M-100 28 C-96 -34 -48 -62 0 -62 C48 -62 96 -34 100 28 C84 14 68 10 52 14 C40 -8 20 -18 0 -18 C-20 -18 -40 -8 -52 14 C-68 10 -84 14 -100 28 Z" className="nr-a-crust" />
      <path d="M-52 14 C-44 -14 -24 -30 0 -30 C24 -30 44 -14 52 14" className="nr-st-crust2" fill="none" strokeWidth="7" strokeLinecap="round" />
      <path d="M-24 -58 C-30 -34 -34 -10 -34 8 M24 -58 C30 -34 34 -10 34 8 M0 -62 L0 -22" className="nr-st-crust2" fill="none" strokeWidth="6" strokeLinecap="round" />
      <path d="M-84 20 C-76 4 -64 2 -54 10 M84 20 C76 4 64 2 54 10" className="nr-st-gold" fill="none" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

/** A morning bun seen from above, a spiral of sugar, about 150 across. */
function Bun({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r="76" className="nr-a-crust-2" />
      <circle r="66" className="nr-a-crust" />
      <path d="M0 0 C10 -6 16 4 8 12 C-6 22 -26 8 -22 -12 C-16 -36 18 -42 34 -26 C54 -6 44 30 18 42 C-14 54 -50 30 -50 -6 C-50 -46 -6 -64 30 -54" className="nr-st-gold" fill="none" strokeWidth="9" strokeLinecap="round" />
      <circle cx="-30" cy="-34" r="4" className="nr-a-bag" />
      <circle cx="40" cy="-24" r="3.5" className="nr-a-bag" />
      <circle cx="30" cy="40" r="4" className="nr-a-bag" />
      <circle cx="-44" cy="20" r="3.5" className="nr-a-bag" />
    </g>
  );
}

/** A round loaf with scoring, about 220 across. */
function Boule({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <ellipse rx="112" ry="82" className="nr-a-crust-2" />
      <ellipse rx="104" ry="74" className="nr-a-crust" />
      <path d="M-62 -34 C-30 -52 30 -52 62 -34 M-76 4 C-34 -18 34 -18 76 4 M-62 40 C-30 20 30 20 62 40" className="nr-st-flour" fill="none" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="-34" cy="-46" rx="30" ry="9" className="nr-a-gold" transform="rotate(-18 -34 -46)" />
    </g>
  );
}

/** A navel orange with a leaf; the mark in the header, about 120 across. */
export function OrangeMark() {
  return (
    <svg viewBox="0 0 120 120" focusable={false} className="nr-mark" aria-hidden="true">
      <circle cx="58" cy="68" r="44" className="nr-a-orange" />
      <path d="M26 56 C30 38 46 26 64 26" className="nr-st-gold" fill="none" strokeWidth="6" strokeLinecap="round" />
      <circle cx="58" cy="100" r="5" className="nr-a-crust-2" />
      <circle cx="58" cy="100" r="2" className="nr-a-orange-2" />
      <path d="M60 26 C62 14 72 6 88 8 C88 22 78 30 62 28 Z" className="nr-a-green" />
      <path d="M62 27 C70 20 76 15 84 12" className="nr-st-leaf" fill="none" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** bakery/hero-case: a pastry case under a striped awning. 4:3. */
export function HeroCase() {
  return (
    <svg viewBox="0 0 1600 1200" {...SVG}>
      <rect width="1600" height="1200" className="nr-a-butter-2" />
      <rect x="0" y="0" width="1600" height="150" className="nr-a-butter" />
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i}>
          <path d={`M${i * 100} 0 H${i * 100 + 100} V92 A50 50 0 0 1 ${i * 100} 92 Z`} className={i % 2 === 0 ? "nr-a-green" : "nr-a-bag"} />
        </g>
      ))}
      <rect x="130" y="250" width="1340" height="780" rx="14" className="nr-a-rye" />
      <rect x="164" y="284" width="1272" height="712" rx="6" className="nr-a-bag" />
      <rect x="164" y="284" width="1272" height="60" className="nr-a-butter" />
      <path d="M200 760 H1400" className="nr-st-steel" strokeWidth="10" fill="none" />
      <path d="M200 534 H1400" className="nr-st-steel" strokeWidth="10" fill="none" />
      <Croissant x={330} y={470} s={0.95} />
      <Croissant x={560} y={476} r={-6} s={0.95} />
      <Bun x={780} y={452} s={0.88} />
      <Bun x={940} y={452} s={0.88} />
      <Croissant x={1160} y={474} r={5} s={0.95} />
      <Croissant x={1330} y={482} r={-4} s={0.8} />
      <Boule x={360} y={690} s={1.05} />
      <Boule x={640} y={694} s={1.05} r={-4} />
      <ellipse cx="930" cy="690" rx="160" ry="60" className="nr-a-crust-2" />
      <ellipse cx="930" cy="684" rx="150" ry="52" className="nr-a-crust" />
      <path d="M820 660 L860 700 M900 650 L940 700 M980 650 L1020 700 M1050 660 L1070 696" className="nr-st-flour" fill="none" strokeWidth="9" strokeLinecap="round" />
      <Boule x={1250} y={690} s={1.05} r={5} />
      <Bun x={300} y={900} s={0.82} />
      <Bun x={460} y={906} s={0.82} />
      <rect x="590" y="860" width="170" height="100" rx="12" className="nr-a-dough" />
      <rect x="800" y="850" width="170" height="108" rx="12" className="nr-a-dough" />
      <rect x="1010" y="860" width="170" height="100" rx="12" className="nr-a-dough" />
      <circle cx="640" cy="900" r="10" className="nr-a-orange" />
      <circle cx="700" cy="930" r="10" className="nr-a-orange" />
      <circle cx="850" cy="896" r="10" className="nr-a-orange-2" />
      <circle cx="920" cy="926" r="10" className="nr-a-orange" />
      <circle cx="1060" cy="900" r="10" className="nr-a-orange" />
      <circle cx="1120" cy="934" r="10" className="nr-a-orange-2" />
      <Croissant x={1300} y={918} r={3} s={0.8} />
      <rect x="130" y="1010" width="1340" height="190" className="nr-a-green" />
      <rect x="130" y="1010" width="1340" height="22" className="nr-a-green-2" />
      <rect x="640" y="1080" width="320" height="62" rx="8" className="nr-a-bag" />
      <rect x="670" y="1104" width="180" height="12" rx="6" className="nr-a-butter-2" />
      <rect x="670" y="1124" width="110" height="8" rx="4" className="nr-a-butter-2" />
      <circle cx="918" cy="1111" r="14" className="nr-a-orange" />
    </svg>
  );
}

/** bakery/rye-loaves: loaves cooling on a rack. 4:5. */
export function RyeLoaves() {
  return (
    <svg viewBox="0 0 480 600" {...SVG}>
      <rect width="480" height="600" className="nr-a-green" />
      <rect y="410" width="480" height="190" className="nr-a-green-2" />
      <circle cx="400" cy="90" r="46" className="nr-a-orange" />
      <path d="M0 270 C80 250 120 290 200 270 S360 250 480 280 V600 H0 Z" className="nr-a-butter" />
      <Boule x={150} y={330} s={0.85} r={-6} />
      <g transform="translate(340 360) rotate(8)">
        <rect x="-96" y="-60" width="192" height="120" rx="58" className="nr-a-crust-2" />
        <rect x="-90" y="-54" width="180" height="108" rx="54" className="nr-a-crust" />
        <path d="M-56 -34 L-34 32 M-18 -40 L4 34 M20 -40 L42 34" className="nr-st-flour" fill="none" strokeWidth="9" strokeLinecap="round" />
      </g>
      <rect x="30" y="440" width="420" height="14" rx="7" className="nr-a-steel" />
      <rect x="30" y="480" width="420" height="14" rx="7" className="nr-a-steel" />
      <rect x="30" y="520" width="420" height="14" rx="7" className="nr-a-steel" />
      <path d="M70 440 V540 M150 440 V540 M230 440 V540 M310 440 V540 M390 440 V540" className="nr-st-steel" strokeWidth="6" fill="none" />
      <Boule x={240} y={412} s={0.62} r={3} />
    </svg>
  );
}

/** bakery/morning-bun: one big bun on a plate. 1:1. */
export function MorningBun() {
  return (
    <svg viewBox="0 0 600 600" {...SVG}>
      <rect width="600" height="600" className="nr-a-orange" />
      <circle cx="300" cy="300" r="268" className="nr-a-orange-2" />
      <circle cx="300" cy="300" r="236" className="nr-a-bag" />
      <circle cx="300" cy="300" r="206" className="nr-a-butter" />
      <Bun x={300} y={300} s={2.2} />
      <g transform="translate(486 112) rotate(20)">
        <rect x="-70" y="-26" width="140" height="52" rx="14" className="nr-a-green" />
        <rect x="-62" y="-18" width="124" height="36" rx="10" className="nr-a-green-2" />
      </g>
    </svg>
  );
}

/** bakery/espresso: a cup and saucer from above. 1:1. */
export function Espresso() {
  return (
    <svg viewBox="0 0 600 600" {...SVG}>
      <rect width="600" height="600" className="nr-a-butter-2" />
      <path d="M0 130 H600 M0 290 H600 M0 450 H600" className="nr-st-wood" strokeWidth="6" fill="none" />
      <ellipse cx="300" cy="320" rx="236" ry="226" className="nr-a-bag" />
      <ellipse cx="300" cy="320" rx="206" ry="198" className="nr-a-butter" />
      <circle cx="270" cy="304" r="132" className="nr-a-green" />
      <circle cx="270" cy="304" r="108" className="nr-a-bag" />
      <circle cx="270" cy="304" r="92" className="nr-a-crust-2" />
      <circle cx="270" cy="304" r="74" className="nr-a-crust" />
      <path d="M230 288 C250 262 292 262 312 290" className="nr-st-gold" fill="none" strokeWidth="9" strokeLinecap="round" />
      <path d="M396 270 C448 270 452 340 396 340" className="nr-st-handle" fill="none" strokeWidth="24" strokeLinecap="round" />
      <rect x="406" y="430" width="150" height="16" rx="8" className="nr-a-steel" transform="rotate(-24 480 438)" />
      <circle cx="108" cy="104" r="46" className="nr-a-orange" />
      <path d="M96 64 C92 44 104 30 124 28 C126 46 116 60 98 64 Z" className="nr-a-green" />
    </svg>
  );
}

/** bakery/pastry-box: an open box of pastries from above. 3:2. */
export function PastryBox() {
  return (
    <svg viewBox="0 0 900 600" {...SVG}>
      <rect width="900" height="600" className="nr-a-green" />
      <rect x="70" y="56" width="760" height="488" rx="22" className="nr-a-green-2" />
      <rect x="90" y="76" width="720" height="448" rx="14" className="nr-a-butter" />
      <path d="M90 300 H810 M450 76 V524" className="nr-st-board" strokeWidth="6" fill="none" />
      <Croissant x={270} y={186} s={0.95} />
      <Croissant x={640} y={190} r={-5} s={0.95} />
      <Bun x={250} y={412} s={0.9} />
      <Bun x={420} y={412} s={0.9} />
      <g transform="translate(640 412)">
        <rect x="-110" y="-70" width="220" height="140" rx="22" className="nr-a-dough" />
        <circle cx="-56" cy="-18" r="9" className="nr-a-rye" />
        <circle cx="-8" cy="22" r="9" className="nr-a-rye" />
        <circle cx="30" cy="-30" r="9" className="nr-a-rye" />
        <circle cx="62" cy="14" r="9" className="nr-a-rye" />
        <circle cx="-30" cy="-44" r="7" className="nr-a-rye" />
      </g>
      <circle cx="810" cy="76" r="40" className="nr-a-orange" />
    </svg>
  );
}

/** bakery/bench: flour on the bench, dough and a scraper. 16:9. */
export function Bench() {
  return (
    <svg viewBox="0 0 1600 900" {...SVG}>
      <rect width="1600" height="900" className="nr-a-oak" />
      <path d="M0 150 H1600 M0 320 H1600 M0 500 H1600 M0 690 H1600" className="nr-st-wood" strokeWidth="8" fill="none" />
      <path d="M300 0 V150 M1100 0 V150 M620 150 V320 M1380 150 V320 M180 320 V500 M860 320 V500 M480 500 V690 M1220 500 V690 M300 690 V900 M980 690 V900" className="nr-st-wood" strokeWidth="6" fill="none" />
      <ellipse cx="780" cy="470" rx="560" ry="300" className="nr-a-flour" opacity="0.55" />
      <ellipse cx="780" cy="470" rx="380" ry="200" className="nr-a-flour" opacity="0.5" />
      <ellipse cx="520" cy="480" rx="190" ry="130" className="nr-a-dough" />
      <ellipse cx="520" cy="468" rx="178" ry="116" className="nr-a-cream" />
      <path d="M430 450 C480 420 560 424 610 462" className="nr-st-dough" fill="none" strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="920" cy="560" rx="120" ry="84" className="nr-a-dough" />
      <ellipse cx="920" cy="550" rx="112" ry="74" className="nr-a-cream" />
      <rect x="1060" y="330" width="320" height="120" rx="10" className="nr-a-steel" transform="rotate(-12 1220 390)" />
      <rect x="1070" y="438" width="300" height="46" rx="14" className="nr-a-green" transform="rotate(-12 1220 460)" />
      <rect x="260" y="640" width="520" height="52" rx="26" className="nr-a-wood" transform="rotate(8 520 666)" />
      <circle cx="1280" cy="660" r="62" className="nr-a-orange" />
      <path d="M1268 600 C1264 580 1276 568 1296 566 C1298 584 1288 598 1270 600 Z" className="nr-a-green" />
      <circle cx="320" cy="230" r="9" className="nr-a-flour" />
      <circle cx="1020" cy="760" r="7" className="nr-a-flour" />
      <circle cx="660" cy="760" r="8" className="nr-a-flour" />
    </svg>
  );
}
