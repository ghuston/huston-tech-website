/**
 * Where each picture stands in the frame and what part of it is seen, for both cuts. A key is a beat, the window (its middle, top, width and height in
 * the frame) and the view (the left, top and width, in the page's own pixels, of what fills it). Between two keys the view eases; a new `take` is a cut.
 */
const PHONE = 390;
const mix = (a, b, by) => a + (b - a) * by;
/** The one ease of every move: slow, fast, slow. */
export const soft = (value) => ((value = Math.max(0, Math.min(1, value))), value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2);

/** The window and the view at a moment, between the two keys around it. */
export function look(keys, beat) {
  let a = keys[0];
  let b = keys[0];
  for (const key of keys) {
    if (key.beat <= beat + 1e-6) a = b = key;
    else {
      b = key;
      break;
    }
  }
  const by = a === b ? 0 : soft((beat - a.beat) / (b.beat - a.beat));
  return { win: a.win.map((value, step) => mix(value, b.win[step], by)), view: a.view.map((value, step) => mix(value, b.view[step], by)) };
}

/** The height of a phone's page in the takes (takes.mjs, PHONE). */
const SCREEN = 640;

/**
 * The shots of one cut. `as` is the take's name on the timeline (the tall cut has its computer window narrower, so its takes are the `-slim` ones).
 * `open` draws a part of the page opening or closing, from two stills of it: `from` before, `to` with it, on the beat `on`.
 */
export function camera(cut) {
  const tall = cut === "tall";
  // The whole screen of the phone, from its first line to the editor's bar.
  const whole = tall ? { win: [540, 580, 690, 1132], view: [0, 0, PHONE] } : { win: [1430, 50, 597, 980], view: [0, 0, PHONE] };
  /** The phone close: the whole width of its screen, `y` the first pixel seen (its own in the wide cut, which sees less); it ends where the screen ends. */
  const [middle, top, wide] = tall ? [540, 560, 960] : [1430, 40, 900];
  const p = (beat, y, own = y) => ({ beat, win: [middle, top, wide, Math.min((tall ? 1960 : 1120) - top, (SCREEN - (tall ? y : own)) * (wide / PHONE))], view: [0, tall ? y : own, PHONE] });
  const desk = (beat, view) => ({ beat, win: tall ? [540, 560, 1000, 1130] : [1208, 107, 1344, 866], view });
  const all = tall ? [0, 0, 500] : [0, 0, 1024];
  const [end, slim] = [tall ? 190 : 640 - 441, tall ? "-slim" : ""];
  return [
    { from: 2, to: 16, take: "say", rise: true, keys: [{ beat: 2, ...whole }, { beat: 5.05, ...whole }, p(5.7, 0), p(15.1, 0), p(15.8, 90, 104)] },
    { from: 16, to: 19, take: "say", keys: [p(16, 90, 104), p(18.1, 104, 108), p(18.9, 0)] },
    { from: 24, to: 28, take: "tap", keys: [p(24, 0)] },
    { from: 28, to: 32, take: "swap", keys: [p(28, 0), p(29.1, 0), p(29.7, 170, 190), p(30.05, 170, 190), p(30.7, 0)] },
    { from: 32, to: 36, take: "yes", keys: [p(32, end)] },
    { from: 36, to: 43, take: "ask", keys: tall ? [desk(36, [608, 0, 416]), desk(38, [640, 0, 384])] : [desk(36, [30, 10, 994]), desk(37.1, [30, 10, 994]), desk(38, [440, 0, 584])] },
    { from: 43, to: 47, take: `section${slim}`, keys: [desk(43, all)], open: { which: "editor", from: "before", to: "after", on: 44, long: 0.9 } },
    { from: 47, to: 51, take: `publish${slim}`, as: "publish", keys: tall ? [desk(47, all)] : [desk(47, all), desk(48.1, all), desk(48.9, [340, 0, 684])] },
    { from: 51, to: 53, take: `section${slim}`, keys: [desk(51, all)], arrives: true, open: { which: "site", to: "live" } },
    { from: 53, to: 55, take: `undo${slim}`, as: "undo", keys: [desk(53, tall ? all : [340, 0, 684])] },
    { from: 55, to: 56, take: `section${slim}`, keys: [desk(55, all)], open: { which: "site", from: "undone", to: "live", on: 55.1, long: 0.55, back: true } },
  ];
}
