/**
 * The stage: `frame(index, cut)` draws one frame of the film and settles when its pictures are in. A pure function of the frame and the cut: nothing
 * runs by itself, nothing is kept from the frame before. The story is timeline.mjs, the framing camera.mjs, the pictures and taps the takes' logs.
 */
import { BREATHS, CLOSE, CUTS, FPS, SAID, SHOTS, TAPS, WORDS, at, saidAt, words } from "/film/timeline.mjs";
import { STRIPS, camera } from "/film/camera.mjs";

const $ = (id) => document.getElementById(id);
const clamp = (value) => Math.max(0, Math.min(1, value));
const soft = (value) => ((value = clamp(value)), value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2);
const out = (value) => 1 - (1 - clamp(value)) ** 4;
const mix = (a, b, by) => a + (b - a) * by;
const px = (value) => `${value.toFixed(2)}px`;

const logs = await (await fetch("/takes.json")).json();
const make = (parent, name, text = "") => {
  const node = document.createElement("div");
  node.className = name;
  node.textContent = text;
  parent.append(node);
  return node;
};
const place = (node, styles) => Object.assign(node.style, styles);

/** A line that arrives: a short rise and a fade, then still. */
function arrive(node, seconds, rise) {
  const by = out(seconds / 0.3);
  node.style.opacity = by;
  return (1 - by) * rise;
}

function bigWords(t, cut, dark) {
  const layer = $("words");
  layer.replaceChildren();
  layer.style.color = dark ? "var(--paper)" : "var(--ink)";
  const { height } = CUTS[cut];
  const tall = cut === "tall";
  const now = WORDS.filter((entry) => t >= at(entry.from) - 1e-6 && t < at(entry.to) - 1e-6);
  const hook = now.some((entry) => entry.from < 4);
  const lines = now.flatMap((entry) => ((!tall && entry.wide) || entry.lines).map((text) => ({ text, entry })));
  const said = t >= at(5) - 1e-6 && t < at(16) - 1e-6;
  if (said) {
    // Every word has its place from the start, so nothing moves while it is said. The tall cut shows one breath at a time, the wide cut the whole sentence.
    const list = words(SAID).map((word, step) => ({ word: `${step ? "" : "“"}${word.replace(/^'/, "‘").replaceAll("'", "’")}`, at: at(saidAt(step)) }));
    list[list.length - 1].word += "”";
    let shown = list;
    if (tall) {
      const starts = BREATHS.map((_, step) => BREATHS.slice(0, step).reduce((sum, count) => sum + count, 0));
      const now = starts.findLastIndex((first) => t >= list[first].at);
      if (now < 0) return;
      shown = list.slice(starts[now], starts[now] + BREATHS[now]);
    }
    const size = tall ? 122 : 96;
    const box = make(layer, "line");
    place(box, { left: px(tall ? 60 : 110), width: px(tall ? 980 : 880), whiteSpace: "normal", fontSize: px(size), lineHeight: 1.05 });
    for (const { word, at: when } of shown) {
      const span = document.createElement("span");
      span.textContent = `${word} `;
      span.style.opacity = t >= when - 1e-6 ? mix(0.35, 1, out((t - when) / 0.12)) : 0;
      box.append(span);
    }
    box.style.top = px(tall ? 440 - box.offsetHeight : (height - box.offsetHeight) / 2);
    return;
  }
  const alone = lines.length === 1;
  const size = (line) => (line.entry.size?.[cut] ?? (tall ? (alone ? 160 : 136) : alone ? 190 : 122)) * (line.entry.accent ? 1.06 : 1);
  if (hook) {
    // The hook stands alone until the phone has risen: both of its lines keep their places from the first.
    const all = [{ text: "Say it.", size: tall ? 200 : 200 }, { text: "Your website", size: tall ? 146 : 150, accent: true }, { text: "changes.", size: tall ? 146 : 150, accent: true }];
    const total = 470;
    let top = tall ? 44 : (height - total) / 2;
    all.forEach((line, step) => {
      const from = step === 0 ? 1 : 2;
      if (t >= at(from) - 1e-6) {
        const node = make(layer, `line${line.accent ? " accent" : ""}`, line.text);
        const down = arrive(node, t - at(from), 50);
        place(node, { left: px(tall ? 60 : 120), top: px(top + down), fontSize: px(line.size) });
      }
      top += line.size * (step === 0 ? 1.0 : 0.9);
    });
    return;
  }
  const sizes = lines.map(size);
  const total = sizes.reduce((sum, value) => sum + value * 1.04, 0);
  let top = tall ? 430 - total - (alone ? 60 : 0) : (height - total) / 2;
  lines.forEach((line, step) => {
    const node = make(layer, `line${line.entry.accent ? " accent" : ""}`, line.text);
    const down = arrive(node, t - at(line.entry.from) - (line.entry.steps ? at(line.entry.steps[step]) : 0), 44);
    place(node, { left: px(tall ? 60 : line.entry.from >= 36 ? 90 : 120), top: px(top + down), fontSize: px(sizes[step]) });
    top += sizes[step] * 1.04;
  });
}

async function show(node, take, name, styles) {
  if (!take) return void make(node, "grey", name);
  const img = new Image();
  img.src = `/takes/${name}`;
  await img.decode();
  Object.assign(img.style, styles);
  node.append(img);
}

/** The window and the view at a moment, between the two keys around it. */
function look(keys, beat) {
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

function hand(kind, x, y, scale, press, ring) {
  const layer = $("hand");
  layer.replaceChildren();
  if (ring !== null) {
    const node = make(layer, "ring");
    const wide = mix(30, 150, out(ring)) * scale;
    place(node, { left: px(x), top: px(y), width: px(wide), height: px(wide), opacity: (1 - ring) * 0.9 });
  }
  const finger = '<path d="M40 8c10 0 17 7 17 17v60c5-8 30-8 31 6 6-9 28-7 28 8 6-7 25-4 25 11v46c0 40-22 66-60 66-30 0-46-14-60-42L-2 128c-8-15 10-29 23-15l3 4V25C24 15 30 8 40 8z" fill="#fff" stroke="#29332d" stroke-width="7" stroke-linejoin="round"/><path d="M88 91v28M116 99v24" fill="none" stroke="#29332d" stroke-width="6" stroke-linecap="round"/>';
  const arrow = '<path d="M0 0v62l15-14 11 26 13-6-11-25h21z" fill="#29332d" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>';
  const size = scale * (1 - press * 0.12);
  layer.insertAdjacentHTML("beforeend", kind === "finger" ? `<svg style="left:${px(x)};top:${px(y)};transform:rotate(-14deg) scale(${size}) translate(-40px,-14px);transform-origin:0 0">${finger}</svg>` : `<svg style="left:${px(x)};top:${px(y)};transform:scale(${size});transform-origin:0 0">${arrow}</svg>`);
}

async function picture(t, cut) {
  const layer = $("pictures");
  layer.replaceChildren();
  $("hand").replaceChildren();
  const beat = t / at(1);
  const tall = cut === "tall";
  if (beat >= 19 - 1e-6 && beat < 24 - 1e-6) return strips(layer, beat, t, tall);
  const shot = camera(cut).find((entry) => beat >= entry.from - 1e-6 && beat < entry.to - 1e-6);
  if (!shot) return;
  const log = logs[shot.take];
  const { win: [cx, top, w, h], view: [vx, vy, vw] } = look(shot.keys, beat);
  const lift = shot.rise ? (1 - out((t - at(shot.from)) / at(0.95))) * (tall ? 1500 : 1100) : 0;
  const node = make(layer, "picture");
  const scale = w / vw;
  place(node, { left: px(cx - w / 2), top: px(top + lift), width: px(w), height: px(h), borderRadius: px(log && !log.touch ? 26 : 46) });
  const index = log ? Math.max(0, Math.min(log.frames - 1, Math.round((t - at(log.from)) * FPS))) : 0;
  await show(node, log, log ? `${shot.take}/${String(index).padStart(5, "0")}.jpg` : shot.take, log ? { width: px(log.width * scale), left: px(-vx * scale), top: px(-vy * scale) } : {});
  if (!log) return;

  // The hand: it comes in before a tap, stands where it tapped even while the view moves on, and leaves after the last tap of the shot.
  const mine = log.taps.filter((tap) => tap.beat >= shot.from - 1e-6 && tap.beat < shot.to - 1e-6);
  const next = mine.find((tap) => tap.beat > beat + 1e-6);
  const last = mine.findLast((tap) => tap.beat <= beat + 1e-6);
  if (!next && !last) return;
  const spot = (tap) => {
    const { win, view } = look(shot.keys, tap.beat);
    const by = win[2] / view[2];
    return [win[0] - win[2] / 2 + (tap.x - view[0]) * by, win[1] + lift + (tap.y - view[1]) * by];
  };
  const { width, height } = CUTS[cut];
  const rest = [Math.min(width - 60, cx + w * 0.42), height + 160];
  let from = last ? spot(last) : rest;
  let to = next ? spot(next) : rest;
  let by;
  if (!last && next.beat - shot.from < 1.2) {
    // A tap soon after a cut: the hand is already on its way.
    from = [to[0] + 190, to[1] + 250];
    by = out((beat - shot.from) / (next.beat - shot.from - 0.08));
  } else if (!last) by = soft((beat - next.beat + 1.15) / 1);
  else if (!next) by = soft((beat - last.beat - 0.45) / 0.8);
  else if (next.beat - last.beat > 3) {
    // A long wait between two taps: the hand steps aside, so nothing it points at is covered.
    const aside = [mix(from[0], rest[0], 0.3), Math.min(from[1] + (tall ? 330 : 260), height + 100)];
    if (beat < next.beat - 1.3) [to, by] = [aside, soft((beat - last.beat - 0.4) / 0.7)];
    else [from, by] = [aside, soft((beat - next.beat + 1.15) / 1)];
  } else {
    const gone = Math.max(last.beat + 0.25, next.beat - 1.2);
    by = soft((beat - gone) / (next.beat - 0.1 - gone));
  }
  const x = mix(from[0], to[0], by);
  const y = mix(from[1], to[1], by) - Math.sin(by * Math.PI) * 14;
  const near = mine.find((tap) => Math.abs(beat - tap.beat) < 0.5);
  const press = near ? Math.exp(-(((beat - near.beat - 0.04) / 0.13) ** 2)) : 0;
  const ring = last && beat - last.beat < 0.85 ? (beat - last.beat) / 0.85 : null;
  hand(log.touch ? "finger" : "arrow", x, y, log.touch ? (tall ? 1.25 : 0.95) : tall ? 1.35 : 1.1, press, ring);
  if (ring !== null) {
    const [rx, ry] = spot(last);
    place($("hand").querySelector(".ring"), { left: px(rx), top: px(ry) });
  }
}

async function strips(layer, beat, t, tall) {
  const log = logs.three;
  const wide = tall ? 960 : 690;
  const gap = tall ? 44 : 34;
  const heights = STRIPS.map(({ name }) => (log ? (log.strips[name].height / 390) * wide : 240));
  const total = heights.reduce((sum, value) => sum + value + gap, -gap);
  let top = tall ? 500 : (1080 - total) / 2;
  for (const [step, { change, name }] of STRIPS.entries()) {
    const node = make(layer, "picture");
    const by = out((t - at(19) - step * 0.05) / 0.34);
    const pulse = beat >= change ? Math.exp(-(((beat - change - 0.1) / 0.3) ** 2)) * 0.035 : 0;
    place(node, { left: px((tall ? 540 : 1420) - wide / 2), top: px(top + (1 - by) * 180), width: px(wide), height: px(heights[step]), borderRadius: "34px", opacity: by, transform: `scale(${1 + pulse})` });
    if (beat >= change) node.style.outline = `${mix(9, 5, clamp(beat - change))}px solid #6d28d9`;
    await show(node, log, log ? `three/${name}-${beat >= change - 1e-6 ? "after" : "before"}.jpg` : name, { width: "100%", left: 0, top: 0 });
    top += heights[step] + gap;
  }
}

function theClose(t, cut) {
  const layer = $("close");
  layer.replaceChildren();
  const logo = $("logo");
  logo.style.opacity = 0;
  const { width, height } = CUTS[cut];
  const tall = cut === "tall";
  const mark = (w, middle, by, from = 0.94) => place(logo, { width: px(w), height: px((w * 932) / 824), left: px((width - w) / 2), top: px(middle - (w * 932) / 824 / 2), opacity: by, transform: `scale(${mix(from, 1, by)})` });
  if (t < at(1) - 1e-6) return mark(tall ? 560 : 440, height / 2, out((t + 0.12) / 0.3));
  if (t < at(CLOSE.price) - 1e-6) return;
  const set = tall
    ? { price: [128, 170], then: [84, 520], hosting: [52, 745], logo: [330, 1100], button: [60, 1370, 700, 140] }
    : { price: [156, 120], then: [78, 312], hosting: [46, 424], logo: [240, 655], button: [42, 850, 500, 100] };
  const lines = [...(tall ? CLOSE.words.price : [CLOSE.words.price.join(" ")]).map((text, step) => [text, set.price, step, CLOSE.price]), ...(tall ? CLOSE.words.then : [CLOSE.words.then.join(" ")]).map((text, step) => [text, set.then, step, CLOSE.then]), [CLOSE.words.hosting, set.hosting, 0, CLOSE.hosting]];
  for (const [text, [size, top], step, from] of lines) {
    if (t < at(from) - 1e-6) continue;
    const node = make(layer, "line center", text);
    const down = arrive(node, t - at(from), 40);
    place(node, { fontSize: px(size), top: px(top + step * size * 1.06 + down), color: "var(--paper)", transform: "translateX(-50%)", fontWeight: from === CLOSE.price ? 650 : 500 });
  }
  if (t < at(CLOSE.logo) - 1e-6) return;
  const by = out((t - at(CLOSE.logo) + 0.04) / 0.32);
  mark(set.logo[0], set.logo[1], by, 0.86);
  const [size, top, w, h] = set.button;
  const node = make(layer, "button", CLOSE.words.button);
  place(node, { fontSize: px(size), top: px(top), width: px(w), height: px(h), opacity: by, transform: `translateX(-50%) scale(${mix(0.92, 1, by)})` });
}

await Promise.all(["600 100px Outfit", "italic 400 100px Newsreader"].map((font) => document.fonts.load(font)));
window.frame = async (index, cut) => {
  const t = index / FPS;
  const shot = SHOTS.findLast((entry) => t >= at(entry.from) - 0.5 / FPS);
  // A frame belongs to the beat it is nearest to, so that a cut is never a frame late.
  const snapped = [...SHOTS.map((entry) => entry.from), ...TAPS.map((tap) => tap.beat), ...WORDS.map((entry) => entry.from), ...STRIPS.map((strip) => strip.change), CLOSE.then, CLOSE.hosting, CLOSE.logo].map(at).find((when) => Math.abs(when - t) <= 0.5 / FPS);
  const time = snapped ?? t;
  $("ground").className = shot.ground;
  bigWords(time, cut, shot.ground === "green");
  theClose(time, cut);
  await picture(time, cut);
};
window.ready = true;
