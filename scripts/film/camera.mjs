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
 * `turns` is the beat a second still takes the place of the first (a take of two stills). `arrives`: the picture settles as it comes.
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
    { from: 1, to: 16, take: "say", rise: 1.7, keys: [{ beat: 1, ...whole }, { beat: 5.05, ...whole }, p(5.7, 0), p(15.1, 0), p(15.8, 90, 104)] },
    { from: 16, to: 19, take: "say", keys: [p(16, 90, 104), p(18.1, 104, 108), p(18.9, 0)] },
    { from: 24, to: 28, take: "tap", keys: [p(24, 0)] },
    { from: 28, to: 31, take: "swap", keys: [p(28, 0), p(29.1, 0), p(29.7, 170, 190)] },
    { from: 31, to: 32, take: "swapped", arrives: true, keys: [p(31, 0)] },
    { from: 32, to: 36, take: "yes", keys: [p(32, end)] },
    { from: 36, to: 44, take: "ask", keys: tall ? [desk(36, [608, 0, 416]), desk(38, [640, 0, 384]), desk(41.1, [640, 0, 384]), desk(41.8, [640, 170, 384])] : [desk(36, [30, 10, 994]), desk(37.1, [30, 10, 994]), desk(38, [440, 0, 584]), desk(41.1, [440, 0, 584]), desk(41.8, [440, 226, 584])] },
    { from: 44, to: 51, take: `page${slim}`, as: "page", keys: tall ? [desk(44, all)] : [desk(44, [0, 64, 780]), desk(44.3, [0, 64, 780]), desk(45, all)] },
    { from: 51, to: 53, take: `live${slim}`, as: "live", arrives: true, keys: [desk(51, all)] },
    { from: 53, to: 56, take: `undo${slim}`, as: "undo", keys: tall ? [desk(53, all)] : [desk(53, all), desk(53.1, all), desk(53.8, [320, 0, 704])] },
    { from: 56, to: 58, take: `home${slim}`, turns: 57, keys: tall ? [desk(56, all)] : [desk(56, [0, 0, 820]), desk(56.1, [0, 0, 820]), desk(57.9, [26, 0, 776])] },
  ];
}
