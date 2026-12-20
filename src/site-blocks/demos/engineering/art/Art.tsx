// The designed art for the engineering demo (docs/demos.md, "Photo slots"). Line art in the demo's one blue, drawn with
// classes (the colors are tokens in engineering.css). It is decorative and holds no words: every word on the drawing is a
// content field drawn in HTML by the hero block. The photo placeholders are hidden from assistive technology by the slot
// and a real photo replaces them.

/** A revision cloud: scallops walked clockwise around a rectangle, so every arc bulges outward. */
function cloudPath(
  x: number,
  y: number,
  w: number,
  h: number,
  step: number,
): string {
  const edge = (length: number) => {
    const n = Math.max(2, Math.round(length / step));
    return { n, d: length / n };
  };
  const top = edge(w);
  const side = edge(h);
  const arc = (d: number, dx: number, dy: number) =>
    `a${(d * 0.62).toFixed(1)} ${(d * 0.62).toFixed(1)} 0 0 1 ${dx.toFixed(1)} ${dy.toFixed(1)}`;
  const parts = [`M${x} ${y}`];
  for (let i = 0; i < top.n; i += 1) parts.push(arc(top.d, top.d, 0));
  for (let i = 0; i < side.n; i += 1) parts.push(arc(side.d, 0, side.d));
  for (let i = 0; i < top.n; i += 1) parts.push(arc(top.d, -top.d, 0));
  for (let i = 0; i < side.n; i += 1) parts.push(arc(side.d, 0, -side.d));
  return `${parts.join(" ")}z`;
}

const CLOUD = cloudPath(214, 160, 330, 200, 36);
const PLAN_BOX = "0 0 800 640";

/**
 * The hero's site plan, as stacked transparent layers that share one view box. The hero's CSS wipes the layers in one after
 * another (the plan drawing itself) and then draws the title block and the revision cloud; the finished stack is the static
 * drawing. Layer 0 is the sheet's grid and never moves.
 */
export function SitePlanLayers() {
  return (
    <>
      <svg
        viewBox={PLAN_BOX}
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        className="fc-layer fc-layer-0"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="fc-plan-grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M40 0H0V40"
              className="fc-s-faint"
              fill="none"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="800" height="640" fill="url(#fc-plan-grid)" />
      </svg>
      <div className="fc-wipe fc-wipe-1">
        <svg
          viewBox={PLAN_BOX}
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
          className="fc-layer"
          aria-hidden="true"
        >
          <g fill="none" className="fc-s-contour" strokeWidth="1.5">
            <path d="M0 540 C150 500 270 560 420 520 S650 460 800 500" />
            <path d="M0 480 C140 440 270 500 420 460 S660 400 800 440" />
            <path d="M0 420 C130 380 270 440 420 400 S670 340 800 380" />
            <path d="M0 360 C130 320 270 380 420 340 S680 280 800 320" />
            <path d="M0 300 C130 260 270 320 420 280 S690 220 800 260" />
            <path d="M0 240 C130 200 270 260 420 220 S700 170 800 200" />
          </g>
        </svg>
      </div>
      <div className="fc-wipe fc-wipe-2">
        <svg
          viewBox={PLAN_BOX}
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
          className="fc-layer"
          aria-hidden="true"
        >
          <polygon
            points="70,90 690,60 735,380 520,470 90,440"
            fill="none"
            className="fc-s-line"
            strokeWidth="3"
            strokeDasharray="22 7 4 7"
          />
          <polygon
            points="118,132 650,106 690,350 506,426 134,398"
            fill="none"
            className="fc-s-line"
            strokeWidth="1.25"
            strokeDasharray="8 6"
          />
        </svg>
      </div>
      <div className="fc-wipe fc-wipe-3">
        <svg
          viewBox={PLAN_BOX}
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
          className="fc-layer"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="fc-plan-hatch"
              width="12"
              height="12"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <path d="M0 0V12" className="fc-s-line" strokeWidth="1" />
            </pattern>
            <marker
              id="fc-plan-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="8"
              markerHeight="8"
              orient="auto-start-reverse"
            >
              <path d="M0 0L10 5L0 10z" className="fc-f-line" />
            </marker>
          </defs>
          <polygon
            points="240,200 480,188 500,320 256,336"
            fill="url(#fc-plan-hatch)"
            className="fc-s-line"
            strokeWidth="2.5"
          />
          <path
            d="M256 336 L150 424"
            fill="none"
            className="fc-s-line"
            strokeWidth="2"
          />
          <path
            d="M268 342 L162 430"
            fill="none"
            className="fc-s-line"
            strokeWidth="1"
            strokeDasharray="4 5"
          />
          <path
            d="M580 150 C628 230 616 300 560 400"
            fill="none"
            className="fc-s-line"
            strokeWidth="2"
            markerEnd="url(#fc-plan-arrow)"
          />
          <path
            d="M170 270 H228"
            fill="none"
            className="fc-s-line"
            strokeWidth="1.5"
            markerEnd="url(#fc-plan-arrow)"
          />
        </svg>
      </div>
      <div className="fc-wipe fc-wipe-4">
        <svg
          viewBox={PLAN_BOX}
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
          className="fc-layer"
          aria-hidden="true"
        >
          <g className="fc-s-line" strokeWidth="2" fill="none">
            <circle cx="70" cy="90" r="8" />
            <circle cx="690" cy="60" r="8" />
            <circle cx="735" cy="380" r="8" />
            <circle cx="520" cy="470" r="8" />
            <circle cx="90" cy="440" r="8" />
            <path d="M58 90H82M70 78V102M678 60H702M690 48V72M723 380H747M735 368V392M508 470H532M520 458V482M78 440H102M90 428V452" />
          </g>
          <g className="fc-s-line" strokeWidth="1.25" fill="none">
            <path d="M90 512H400M90 502V522M400 502V522" />
            <path d="M34 90V440M24 90H44M24 440H44" />
          </g>
          <g
            className="fc-s-line"
            strokeWidth="2"
            fill="none"
            transform="translate(88 590)"
          >
            <circle r="30" />
            <path d="M0 24V-22" />
            <path d="M-10 -8L0 -24L10 -8z" className="fc-f-line" />
          </g>
        </svg>
      </div>
      <svg
        viewBox={PLAN_BOX}
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        className="fc-layer fc-layer-cloud"
        aria-hidden="true"
      >
        <path
          d={CLOUD}
          fill="none"
          className="fc-s-redline"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
}

/** engineering/aerial-lots: graded lots, new streets and a basin from above. 2:1. */
export function AerialLots() {
  return (
    <svg
      viewBox="0 0 1000 500"
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
      className="fc-art"
    >
      <defs>
        <pattern
          id="fc-aerial-grid"
          width="50"
          height="50"
          patternUnits="userSpaceOnUse"
        >
          <path d="M50 0H0V50" className="fc-s-faint" fill="none" />
        </pattern>
        <pattern
          id="fc-aerial-hatch"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0V10" className="fc-s-contour" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="1000" height="500" className="fc-f-tint" />
      <rect width="1000" height="500" fill="url(#fc-aerial-grid)" />
      <path
        d="M0 330 C200 300 360 360 560 320 S860 280 1000 300 V500 H0z"
        fill="url(#fc-aerial-hatch)"
      />
      <g className="fc-f-paper fc-s-line" strokeWidth="2.5">
        <path d="M0 210H1000V250H0z" />
        <path d="M300 0H340V500H300z" />
        <path d="M720 0H760V210H720z" />
      </g>
      <g
        fill="none"
        className="fc-s-line"
        strokeWidth="1.25"
        strokeDasharray="14 10"
      >
        <path d="M0 230H1000" />
        <path d="M320 0V500" />
        <path d="M740 0V210" />
      </g>
      <g className="fc-f-paper fc-s-line" strokeWidth="2">
        <rect x="40" y="40" width="110" height="140" />
        <rect x="170" y="40" width="110" height="140" />
        <rect x="360" y="40" width="130" height="140" />
        <rect x="510" y="40" width="130" height="140" />
        <rect x="360" y="270" width="130" height="150" />
        <rect x="510" y="270" width="130" height="150" />
        <rect x="780" y="40" width="170" height="140" />
        <rect x="40" y="280" width="110" height="170" />
        <rect x="170" y="280" width="110" height="170" />
      </g>
      <g className="fc-f-line" opacity="0.22">
        <rect x="64" y="70" width="62" height="64" />
        <rect x="194" y="70" width="62" height="64" />
        <rect x="388" y="66" width="74" height="70" />
        <rect x="538" y="66" width="74" height="70" />
        <rect x="388" y="300" width="74" height="76" />
        <rect x="538" y="300" width="74" height="76" />
        <rect x="816" y="68" width="98" height="70" />
      </g>
      <ellipse
        cx="860"
        cy="390"
        rx="110"
        ry="60"
        className="fc-f-paper fc-s-line"
        strokeWidth="2.5"
      />
      <ellipse
        cx="860"
        cy="390"
        rx="70"
        ry="34"
        fill="none"
        className="fc-s-line"
        strokeWidth="1.25"
      />
    </svg>
  );
}

/** engineering/stakes: survey stakes with a string line over a graded pad. Drawn on a tall view box with the subject in the middle, so a wide or tall crop keeps it. */
export function SurveyStakes() {
  return (
    <svg
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
      className="fc-art"
    >
      <defs>
        <pattern
          id="fc-stakes-grid"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path d="M40 0H0V40" className="fc-s-faint" fill="none" />
        </pattern>
      </defs>
      <rect width="600" height="800" className="fc-f-paper" />
      <rect width="600" height="800" fill="url(#fc-stakes-grid)" />
      <path
        d="M0 520 C120 508 200 492 300 490 C400 492 480 508 600 520 V800 H0z"
        className="fc-f-tint fc-s-line"
        strokeWidth="2.5"
      />
      <path
        d="M0 600 C120 590 200 576 300 574 C400 576 480 590 600 600"
        fill="none"
        className="fc-s-faint"
        strokeWidth="2"
      />
      <path
        d="M0 690 C120 680 200 668 300 666 C400 668 480 680 600 690"
        fill="none"
        className="fc-s-faint"
        strokeWidth="2"
      />
      <g className="fc-s-line" strokeWidth="2.5" fill="none">
        <path d="M130 508V330L158 330V504" className="fc-f-paper" />
        <path d="M286 492V290L314 290V492" className="fc-f-paper" />
        <path d="M442 506V330L470 330V510" className="fc-f-paper" />
        <path d="M158 344L286 304L314 304L442 344" strokeDasharray="10 5" />
      </g>
      <path d="M286 290L240 268V312z" className="fc-f-line" />
      <path
        d="M314 560V610M304 560H324M304 610H324"
        className="fc-s-line"
        strokeWidth="1.25"
        fill="none"
      />
    </svg>
  );
}

/** engineering/drawings: a plan sheet, a triangular scale and a pencil, seen from above, centred on a tall view box. */
export function DrawingsOnTable() {
  return (
    <svg
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
      className="fc-art"
    >
      <defs>
        <pattern
          id="fc-desk-grid"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path d="M32 0H0V32" className="fc-s-faint" fill="none" />
        </pattern>
      </defs>
      <rect width="600" height="800" className="fc-f-tint" />
      <g transform="rotate(-4 300 400)">
        <rect
          x="130"
          y="200"
          width="340"
          height="400"
          className="fc-f-paper fc-s-line"
          strokeWidth="2.5"
        />
        <rect
          x="130"
          y="200"
          width="340"
          height="400"
          fill="url(#fc-desk-grid)"
        />
        <rect
          x="144"
          y="214"
          width="312"
          height="372"
          fill="none"
          className="fc-s-line"
          strokeWidth="1.25"
        />
        <polygon
          points="190,270 400,254 430,420 250,470 196,430"
          fill="none"
          className="fc-s-line"
          strokeWidth="2.5"
          strokeDasharray="14 6 3 6"
        />
        <rect
          x="262"
          y="318"
          width="96"
          height="62"
          fill="none"
          className="fc-s-line"
          strokeWidth="2"
        />
        <rect
          x="270"
          y="510"
          width="176"
          height="62"
          fill="none"
          className="fc-s-line"
          strokeWidth="1.5"
        />
        <path
          d="M270 531H446M270 552H446M358 510V572"
          fill="none"
          className="fc-s-line"
          strokeWidth="1"
        />
      </g>
      <g transform="rotate(-70 300 400)">
        <rect
          x="170"
          y="388"
          width="260"
          height="22"
          className="fc-f-paper fc-s-line"
          strokeWidth="2.5"
        />
        <path
          d="M430 388L462 399L430 410z"
          className="fc-f-paper fc-s-line"
          strokeWidth="2.5"
        />
        <path d="M170 388V410" className="fc-s-line" strokeWidth="2.5" />
      </g>
      <g transform="rotate(10 300 660)">
        <rect
          x="140"
          y="640"
          width="320"
          height="34"
          className="fc-f-paper fc-s-line"
          strokeWidth="2.5"
        />
        <path
          d="M170 640V656M200 640V652M230 640V656M260 640V652M290 640V656M320 640V652M350 640V656M380 640V652M410 640V656"
          className="fc-s-line"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}

/** engineering/drainage: a concrete channel running down the middle with a slope on its left, centred on a tall view box. */
export function DrainageChannel() {
  return (
    <svg
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
      className="fc-art"
    >
      <defs>
        <pattern
          id="fc-drain-hatch"
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0V14" className="fc-s-contour" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="600" height="800" className="fc-f-tint" />
      <path d="M0 0H230L90 800H0z" fill="url(#fc-drain-hatch)" />
      <path
        d="M230 0L90 800"
        fill="none"
        className="fc-s-line"
        strokeWidth="2.5"
      />
      <g fill="none" className="fc-s-contour" strokeWidth="1.5">
        <path d="M0 180C50 170 110 176 190 150" />
        <path d="M0 400C40 390 90 394 150 372" />
        <path d="M0 620C30 612 70 616 110 600" />
      </g>
      <path
        d="M255 0H345L520 800H170z"
        className="fc-f-paper fc-s-line"
        strokeWidth="2.5"
      />
      <path
        d="M285 0H320L440 800H250z"
        className="fc-f-tint fc-s-line"
        strokeWidth="1.5"
      />
      <g className="fc-s-line" strokeWidth="1.5" fill="none">
        <path d="M262 150H240M232 400H212M208 650H188" />
        <path d="M338 150H360M368 400H390M398 650H420" />
        <path d="M300 120V200M295 190L300 204L305 190M300 330V410M295 400L300 414L305 400" />
      </g>
    </svg>
  );
}
