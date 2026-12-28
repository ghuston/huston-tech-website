/**
 * Where each picture stands in the frame and what part of it is seen, for both cuts. A key is a beat, the window (its middle, top, width and height in
 * the frame) and the view (the left, top and width, in the page's own pixels, of what fills it). Between two keys the view eases; a new `take` is a cut.
 */
const PHONE = 390;

/** A phone's keys: always the whole width of the screen, so no line of it is ever cut; `y` is the first pixel seen, `w` how wide it stands. */
const phone = (cut) => (beat, y, w) => (cut === "tall" ? { beat, win: [540, 480, w, 1500], view: [0, y, PHONE] } : { beat, win: [1420, 70, w, 1070], view: [0, y, PHONE] });

export function camera(cut) {
  const tall = cut === "tall";
  const p = phone(cut);
  const small = tall ? 860 : 680;
  const near = tall ? 960 : 780;
  // Under the hook, which is taller than the other words, the phone stands lower.
  const low = (key) => (tall ? { ...key, win: [540, 580, small, 1500] } : key);
  const desk = (beat, view) => ({ beat, win: tall ? [540, 480, 1000, 1240] : [1250, 170, 1200, 740], view });
  return [
    { from: 2, to: 16, take: "say", rise: true, keys: [low(p(2, 0, small)), low(p(3.4, 0, small)), p(4.4, 0, small), p(5, 0, near), p(14, 0, near), p(15, 0, near)] },
    { from: 16, to: 19, take: "say", keys: [p(16, 90, small), p(17.5, 90, near)] },
    { from: 24, to: 28, take: "tap", keys: [p(24, 60, small), p(25, 60, small), p(26, 0, near)] },
    { from: 28, to: 32, take: "swap", keys: [p(28, 0, small), p(29, 0, small), p(30, 60, near), p(31, 0, near)] },
    { from: 32, to: 36, take: "yes", keys: [p(32, 180, small), p(33, 240, near)] },
    { from: 36, to: 38, take: "ask", keys: tall ? [{ beat: 36, win: [540, 620, 1000, 645], view: [0, 0, 1024] }] : [desk(36, [0, 0, 1024]), desk(37, [0, 0, 1024]), desk(38, [200, 0, 824])] },
    { from: 38, to: 43, take: "ask", keys: [desk(38, tall ? [640, 0, 384] : [384, 0, 640])] },
    { from: 43, to: 48, take: "ask", keys: [desk(43, tall ? [0, 60, 560] : [0, 60, 760])] },
    { from: 48, to: 52, take: "ask", keys: [desk(48, tall ? [640, 0, 384] : [384, 0, 640])] },
    { from: 52, to: 56, take: "undo", keys: [desk(52, tall ? [640, 0, 384] : [384, 0, 640])] },
  ];
}

/** Beats 19 to 24: three strips of the same screen, before and after the one tap, each changing on its own beat. `view` is the strip of the page (top, height). */
export const STRIPS = [
  { change: 20, name: "hours" },
  { change: 21, name: "notice" },
  { change: 22, name: "button" },
];
