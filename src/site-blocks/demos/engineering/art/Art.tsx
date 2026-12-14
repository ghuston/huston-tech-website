// The designed placeholders for the engineering demo's photo slots (docs/demos.md, "Photo slots"). Line art in the demo's
// one blue, drawn with classes (the colors are tokens in engineering.css). They are decorative: the slot hides them from
// assistive technology, and a real photo replaces them.

/** engineering/hero: a small site plan: boundary, setback, contours, a building pad, stakes and a drainage arrow. 3:2. */
export function SitePlan() {
  return (
    <svg viewBox="100 0 760 640" preserveAspectRatio="xMidYMid slice" focusable="false" className="fc-art">
      <defs>
        <pattern id="fc-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" className="fc-s-faint" fill="none" />
        </pattern>
        <pattern id="fc-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V12" className="fc-s-line" strokeWidth="1" />
        </pattern>
        <marker id="fc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" className="fc-f-line" />
        </marker>
      </defs>
      <rect x="0" width="960" height="640" className="fc-f-paper" />
      <rect x="0" width="960" height="640" fill="url(#fc-grid)" />
      <g fill="none" className="fc-s-contour" strokeWidth="1.5">
        <path d="M0 520 C180 470 300 540 470 500 S780 430 960 470" />
        <path d="M0 460 C170 410 300 480 470 440 S790 370 960 410" />
        <path d="M0 400 C160 350 300 420 470 380 S800 310 960 350" />
        <path d="M0 340 C150 290 300 360 470 320 S810 250 960 290" />
        <path d="M0 280 C150 230 300 300 470 260 S820 190 960 230" />
      </g>
      <polygon points="170,120 770,90 830,410 590,540 200,490" fill="none" className="fc-s-line" strokeWidth="3" strokeDasharray="22 7 4 7" />
      <polygon points="215,160 735,134 785,396 575,498 238,456" fill="none" className="fc-s-line" strokeWidth="1.25" strokeDasharray="8 6" />
      <polygon points="330,220 600,208 620,350 346,364" fill="url(#fc-hatch)" className="fc-s-line" strokeWidth="2.5" />
      <path d="M346 364 L238 456" fill="none" className="fc-s-line" strokeWidth="2" />
      <path d="M338 364 L230 448" fill="none" className="fc-s-line" strokeWidth="1" strokeDasharray="4 5" />
      <path d="M660 160 C700 240 690 300 640 420" fill="none" className="fc-s-line" strokeWidth="2" markerEnd="url(#fc-arrow)" />
      <path d="M250 330 H312" fill="none" className="fc-s-line" strokeWidth="1.5" markerEnd="url(#fc-arrow)" />
      <g className="fc-s-line" strokeWidth="2" fill="none">
        <circle cx="170" cy="120" r="8" />
        <circle cx="770" cy="90" r="8" />
        <circle cx="830" cy="410" r="8" />
        <circle cx="590" cy="540" r="8" />
        <circle cx="200" cy="490" r="8" />
        <path d="M158 120H182M170 108V132M758 90H782M770 78V102M818 410H842M830 398V422M578 540H602M590 528V552M188 490H212M200 478V502" />
      </g>
      <g className="fc-s-line" strokeWidth="1.25" fill="none">
        <path d="M170 566H830M170 556V576M830 556V576" />
        <path d="M122 120V490M112 120H132M112 490H132" />
      </g>
      <g className="fc-s-line" strokeWidth="2" fill="none" transform="translate(780 510)">
        <circle r="30" />
        <path d="M0 24V-22M-10 -8L0 -24L10 -8" />
      </g>
      <text x="780" y="468" textAnchor="middle" className="fc-art-text">
        N
      </text>
      <text x="400" y="552" textAnchor="middle" className="fc-art-text">
        182.40 ft
      </text>
      <text x="470" y="296" textAnchor="middle" className="fc-art-text">
        PAD EL 112.0
      </text>
      <text x="165" y="96" className="fc-art-text">
        C-1 / GRADING
      </text>
    </svg>
  );
}

/** engineering/stakes: survey stakes with a string line over a graded pad, in a short wide crop. */
export function SurveyStakes() {
  return (
    <svg viewBox="0 0 960 420" preserveAspectRatio="xMidYMid slice" focusable="false" className="fc-art">
      <defs>
        <pattern id="fc-grid2" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" className="fc-s-faint" fill="none" />
        </pattern>
      </defs>
      <rect width="960" height="420" className="fc-f-paper" />
      <rect width="960" height="420" fill="url(#fc-grid2)" />
      <path d="M0 300 C160 292 280 280 420 276 L560 276 C700 276 820 310 960 322 V420 H0 Z" className="fc-f-paper fc-s-line" strokeWidth="2.5" />
      <path d="M0 340 C160 332 280 320 420 316 L560 316 C700 316 820 346 960 358" fill="none" className="fc-s-faint" strokeWidth="2" />
      <path d="M0 380 C160 372 280 362 420 358 L560 358 C700 358 820 380 960 392" fill="none" className="fc-s-faint" strokeWidth="2" />
      <g className="fc-s-line" strokeWidth="2.5" fill="none">
        <path d="M150 296V150L178 150V294" className="fc-f-paper" />
        <path d="M470 276V120L498 120V276" className="fc-f-paper" />
        <path d="M800 306V170L828 170V310" className="fc-f-paper" />
        <path d="M178 160L470 130L498 130L800 180" strokeDasharray="10 5" />
        <path d="M150 190H178M470 160H498M800 210H828" />
      </g>
      <g className="fc-f-line">
        <path d="M150 150L110 130V170z" />
        <path d="M470 120L430 100V140z" />
        <path d="M800 170L760 150V190z" />
      </g>
      <g className="fc-s-line" strokeWidth="1.25" fill="none">
        <path d="M498 276V340M488 276H508M488 340H508" />
        <path d="M580 276H700" strokeDasharray="6 5" />
      </g>
      <text x="520" y="312" className="fc-art-text">
        CUT 0.8 ft
      </text>
      <text x="40" y="384" className="fc-art-text">
        STAKES AT 25 ft
      </text>
    </svg>
  );
}

/** engineering/table: a plan sheet, a roll of drawings, a triangular scale and a pencil, seen from above. 4:3. */
export function DrawingsOnTable() {
  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" focusable="false" className="fc-art">
      <defs>
        <pattern id="fc-grid3" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" className="fc-s-faint" fill="none" />
        </pattern>
      </defs>
      <rect width="800" height="600" className="fc-f-tint" />
      <g transform="rotate(-4 400 300)">
        <rect x="90" y="70" width="520" height="400" className="fc-f-paper fc-s-line" strokeWidth="2.5" />
        <rect x="90" y="70" width="520" height="400" fill="url(#fc-grid3)" />
        <rect x="104" y="84" width="492" height="372" fill="none" className="fc-s-line" strokeWidth="1.25" />
        <polygon points="190,150 420,128 460,300 280,360 200,320" fill="none" className="fc-s-line" strokeWidth="2.5" strokeDasharray="14 6 3 6" />
        <rect x="270" y="190" width="120" height="76" fill="none" className="fc-s-line" strokeWidth="2" />
        <path d="M440 150C470 220 460 260 430 330" fill="none" className="fc-s-line" strokeWidth="1.5" />
        <rect x="396" y="388" width="200" height="68" fill="none" className="fc-s-line" strokeWidth="1.5" />
        <path d="M396 410H596M396 432H596M490 388V456" fill="none" className="fc-s-line" strokeWidth="1" />
      </g>
      <g transform="rotate(-18 620 470)">
        <rect x="470" y="440" width="330" height="62" rx="31" className="fc-f-paper fc-s-line" strokeWidth="2.5" />
        <ellipse cx="800" cy="471" rx="12" ry="31" className="fc-f-paper fc-s-line" strokeWidth="2.5" />
        <path d="M520 450V500M600 450V500M680 450V500" className="fc-s-faint" strokeWidth="2" />
      </g>
      <g transform="rotate(8 200 540)">
        <rect x="40" y="520" width="380" height="36" className="fc-f-paper fc-s-line" strokeWidth="2.5" />
        <path d="M70 520V536M100 520V532M130 520V536M160 520V532M190 520V536M220 520V532M250 520V536M280 520V532M310 520V536M340 520V532M370 520V536" className="fc-s-line" strokeWidth="1.5" />
      </g>
      <g transform="rotate(-62 700 150)">
        <rect x="560" y="138" width="230" height="22" className="fc-f-paper fc-s-line" strokeWidth="2.5" />
        <path d="M790 138L826 149L790 160z" className="fc-f-paper fc-s-line" strokeWidth="2.5" />
        <path d="M560 138V160" className="fc-s-line" strokeWidth="2.5" />
      </g>
    </svg>
  );
}
