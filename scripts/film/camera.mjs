/**
 * Where each picture stands in the frame and what part of it is seen, for both cuts. A key is a beat, the window (its middle, top, width and height in
 * the frame) and the view (the left, top and width, in the page's own pixels, of what fills it). Between two keys the view eases; a new `take` is a cut.
 */
const PHONE = 390;

/** A phone's keys: always the whole width of the screen, so no line of it is ever cut; `y` is the first pixel seen (its own in the wide cut, which sees less), `w` how wide it stands. */
const phone = (cut) => (beat, y, w, wide = y) => (cut === "tall" ? { beat, win: [540, 480, w, 1500], view: [0, y, PHONE] } : { beat, win: [1420, 70, w, 1070], view: [0, wide, PHONE] });

export function camera(cut) {
  const tall = cut === "tall";
  const p = phone(cut);
  const small = tall ? 860 : 680;
  const near = tall ? 960 : 780;
  // Under the hook, which is taller than the other words, the phone stands lower.
  const low = (key) => (tall ? { ...key, win: [540, 580, small, 1500] } : key);
  const desk = (beat, view) => ({ beat, win: tall ? [540, 480, 1000, 1240] : [1250, 150, 1200, 773], view });
  return [
    { from: 2, to: 16, take: "say", rise: true, keys: [low(p(2, 0, small)), low(p(4.5, 0, small)), p(5.3, 0, near), p(15.1, 0, near), p(15.8, 260, near, 330)] },
    { from: 16, to: 19, take: "say", keys: [p(16, 90, small, 130), p(17.4, 110, near, 200), p(18.1, 110, near, 200), p(18.9, 0, near)] },
    { from: 24, to: 28, take: "tap", keys: [p(24, 0, small), p(25, 0, small), p(26, 0, near)] },
    { from: 28, to: 32, take: "swap", keys: [p(28, 0, small), p(29.1, 0, small), p(29.8, 170, near, 230), p(30.2, 170, near, 230), p(31, 0, near)] },
    { from: 32, to: 36, take: "yes", keys: [p(32, 190, small, 264), p(33, 250, near, 330)] },
    ...(tall
      ? [
          { from: 36, to: 38, take: "ask", keys: [{ beat: 36, win: [540, 640, 1000, 645], view: [0, 0, 1024] }] },
          { from: 38, to: 43, take: "ask", keys: [desk(38, [640, 0, 384])] },
          { from: 43, to: 47, take: "ask", keys: [desk(43, [0, 0, 530]), desk(44.6, [0, 0, 530]), desk(46, [0, 52, 490])] },
          { from: 47, to: 51, take: "ask", keys: [desk(47, [640, 184, 384]), desk(48.1, [640, 184, 384]), desk(48.8, [640, 0, 384])] },
          { from: 51, to: 52, take: "ask", keys: [desk(51, [0, 52, 490])] },
          { from: 52, to: 53, take: "live", keys: [desk(52, [0, 52, 490])] },
          { from: 53, to: 55, take: "undo", keys: [desk(53, [640, 0, 384])] },
          { from: 55, to: 56, take: "undone", keys: [desk(55, [0, 52, 490])] },
        ]
      : [
          { from: 36, to: 38, take: "ask", keys: [desk(36, [0, 0, 1024]), desk(37, [0, 0, 1024]), desk(38, [266, 0, 758])] },
          { from: 38, to: 43, take: "ask", keys: [desk(38, [384, 0, 640])] },
          { from: 43, to: 47, take: "ask", keys: [desk(43, [0, 60, 820]), desk(44.6, [0, 60, 820]), desk(46, [0, 160, 700])] },
          { from: 47, to: 51, take: "ask", keys: [desk(47, [384, 247, 640]), desk(48.1, [384, 247, 640]), desk(48.8, [384, 0, 640])] },
          { from: 51, to: 52, take: "ask", keys: [desk(51, [0, 110, 850])] },
          { from: 52, to: 53, take: "live", keys: [desk(52, [0, 200, 700])] },
          { from: 53, to: 55, take: "undo", keys: [desk(53, [384, 0, 640])] },
          { from: 55, to: 56, take: "undone", keys: [desk(55, [0, 200, 700])] },
        ]),
  ];
}

/** Beats 19 to 24: three strips of the same screen, before and after the one tap, each changing on its own beat. `view` is the strip of the page (top, height). */
export const STRIPS = [
  { change: 20, name: "hours" },
  { change: 21, name: "notice" },
  { change: 22, name: "button" },
];
