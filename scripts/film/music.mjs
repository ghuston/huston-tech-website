/**
 * The film's music, written here note by note and made without a library: `node scripts/film/music.mjs [out.wav]` writes 18 bars at the timeline's
 * tempo. Warm and light: a soft kick, plucked notes, a pad that rises, a small wooden sound under each tap, a breath, and one last chord on the logo.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BEAT, BEATS, CLOSE, SECONDS, TAPS } from "./timeline.mjs";

export const RATE = 48_000;
const LENGTH = Math.round(SECONDS * RATE);
const hz = (note) => 440 * 2 ** ((note - 69) / 12);
const TAU = Math.PI * 2;

/** Four chords, one a bar: F, D minor, B flat, C (low note, then the notes the pad and the plucks take). */
const CHORDS = [
  { bass: 41, notes: [57, 60, 64, 67] },
  { bass: 38, notes: [57, 60, 62, 65] },
  { bass: 46, notes: [58, 62, 65, 69] },
  { bass: 36, notes: [55, 60, 62, 64] },
];
/** The plucks of a bar, in eighths: which note of the chord, and whether an octave up. */
const FIGURE = [[0, 0], [2, 0], [1, 1], [3, 0], [2, 1], [1, 0], [3, 1], [2, 0]];
/** The tune of bars 7 to 12, per bar: [eighth, note, length in eighths]. */
const TUNE = [
  [[0, 81, 3], [3, 79, 1], [4, 76, 4]],
  [[0, 77, 3], [3, 76, 1], [4, 74, 4]],
  [[0, 77, 2], [2, 81, 2], [4, 82, 4]],
  [[0, 79, 3], [3, 76, 1], [4, 84, 4]],
  [[0, 81, 2], [2, 84, 2], [4, 81, 4]],
  [[0, 77, 2], [2, 81, 2], [4, 86, 4]],
];

export function compose() {
  const dry = [new Float64Array(LENGTH), new Float64Array(LENGTH)];
  const wet = [new Float64Array(LENGTH), new Float64Array(LENGTH)];
  const duck = new Float64Array(LENGTH).fill(1);
  let seed = 7;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

  /** Adds `make(seconds)` from a beat for some seconds, at a place between left (-1) and right (1). */
  const add = (beat, seconds, make, { gain = 1, pan = 0, send = 0, ducked = false } = {}) => {
    const start = Math.round(beat * BEAT * RATE);
    const left = Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
    const right = Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
    for (let i = 0; i < seconds * RATE && start + i < LENGTH; i += 1) {
      const value = make(i / RATE) * gain * (ducked ? duck[start + i] : 1);
      dry[0][start + i] += value * left;
      dry[1][start + i] += value * right;
      wet[0][start + i] += value * left * send;
      wet[1][start + i] += value * right * send;
    }
  };

  const kick = (beat, gain) => {
    const start = Math.round(beat * BEAT * RATE);
    for (let i = 0; i < 0.28 * RATE && start + i < LENGTH; i += 1) duck[start + i] = Math.min(duck[start + i], 1 - 0.34 * gain * Math.exp(-i / RATE / 0.09));
    add(beat, 0.34, (t) => Math.min(1, t / 0.004) * (Math.sin(TAU * (52 * t + (92 / 26) * (1 - Math.exp(-26 * t)))) * Math.exp(-t / 0.11) + 0.22 * Math.sin(TAU * 210 * t) * Math.exp(-t / 0.022)), { gain: 0.6 * gain });
  };
  const pluck = (beat, note, gain, pan = 0, ring = 0.42) => {
    const f = hz(note);
    add(beat, ring * 4, (t) => {
      let sum = 0;
      for (let n = 1; n <= 6 && n * f < 4200; n += 1) sum += (Math.sin(TAU * n * f * t) * Math.exp((-t * (0.55 + 0.45 * n)) / ring)) / n ** 1.75;
      return sum * Math.min(1, t / 0.006);
    }, { gain: 0.17 * gain, pan, send: 0.34, ducked: true });
  };
  const bell = (beat, note, eighths, gain) => {
    const f = hz(note);
    const ring = 0.24 + eighths * 0.11;
    add(beat, ring * 5, (t) => (Math.sin(TAU * f * t) + 0.32 * Math.sin(TAU * 2 * f * t) * Math.exp(-t / 0.18) + 0.1 * Math.sin(TAU * 4 * f * t) * Math.exp(-t / 0.05)) * Math.exp(-t / ring) * Math.min(1, t / 0.009), { gain: 0.125 * gain, pan: 0.12, send: 0.5, ducked: true });
  };
  const bass = (beat, note, beats, gain) => {
    const f = hz(note);
    const long = beats * BEAT;
    add(beat, long, (t) => (Math.sin(TAU * f * t) + 0.55 * Math.sin(TAU * 2 * f * t) + 0.26 * Math.sin(TAU * 3 * f * t) + 0.1 * Math.sin(TAU * 4 * f * t)) * Math.min(1, t / 0.012) * Math.min(1, (long - t) / 0.05) * Math.exp(-t / 0.9), { gain: 0.17 * gain, ducked: true });
  };
  const pad = (beat, beats, notes, from, to, open) => {
    const long = beats * BEAT;
    notes.forEach((note, voice) => {
      for (const side of [-1, 1]) {
        const f = hz(note) * (1 + side * 0.0021);
        add(beat, long + 0.35, (t) => {
          let sum = 0;
          for (let n = 1; n <= 5; n += 1) sum += Math.sin(TAU * n * f * t + voice + n) / n ** (2.3 - open * 0.7);
          const level = from + (to - from) * Math.min(1, t / long);
          return sum * level * Math.min(1, t / 0.16) * Math.min(1, (long + 0.35 - t) / 0.35);
        }, { gain: 0.034, pan: side * 0.6, send: 0.4, ducked: true });
      }
    });
  };
  const brush = (beat, gain, long = 0.05) => {
    let low = 0;
    let lower = 0;
    add(beat, long * 5, (t) => {
      low += 0.42 * (noise() - low);
      lower += 0.1 * (low - lower);
      return (low - lower) * Math.exp(-t / long) * Math.min(1, t / 0.005);
    }, { gain: 0.16 * gain, pan: 0.2, send: 0.12 });
  };
  const tick = (beat) => add(beat, 0.16, (t) => (Math.sin(TAU * (720 * t + 3 * (1 - Math.exp(-70 * t)))) + 0.4 * Math.sin(TAU * 1460 * t) * Math.exp(-t / 0.012)) * Math.exp(-t / 0.032) * Math.min(1, t / 0.002), { gain: 0.26, send: 0.2 });

  /** The breath: the beat before the last chord, where all of this stops. */
  const still = CLOSE.logo - 1;
  // The kicks first, because the rest makes room for them.
  for (let beat = 0; beat < still; beat += 1) {
    const bar = Math.floor(beat / 4);
    if (bar === 0 ? beat !== 3 : bar < 6 || bar === 14 ? beat % 2 === 0 : true) kick(beat, bar === 0 ? 0.8 : bar < 6 ? 0.75 : bar < 12 ? 1 : 0.8);
  }
  for (let bar = 0; bar * 4 < still; bar += 1) {
    const chord = CHORDS[bar % 4];
    const from = bar * 4;
    const lift = bar >= 6 && bar < 12;
    const last = bar * 4 + 4 > still;
    const left = Math.min(4, still - bar * 4);
    const open = lift ? 0.5 + (bar - 6) / 10 : bar < 6 ? bar / 14 : 0.35;
    pad(from, left, lift ? [...chord.notes, chord.notes[0] + 12] : chord.notes, 0.5 + open * 0.6, last ? 1.5 : 0.65 + open * 0.75, open);
    if (bar > 0) {
      const steps = lift ? [[0, 1.5], [1.5, 1], [2.5, 1.5]] : [[0, 2], [2, 2]].filter(([step]) => step < left).map(([step, beats]) => [step, Math.min(beats, left - step)]);
      for (const [step, beats] of steps) bass(from + step, chord.bass + (step === 1.5 ? 12 : 0), beats, lift ? 1 : 0.85);
    }
    if (bar > 0) {
      FIGURE.forEach(([note, up], eighth) => {
        if (eighth / 2 >= left) return;
        // Under the spoken words the plucks thin out.
        if (bar < 4 && eighth % 2 === 1 && bar !== 3) return;
        pluck(from + eighth / 2, chord.notes[note] + up * 12 + (lift && eighth % 4 === 2 ? 12 : 0), (eighth % 4 === 0 ? 1 : 0.76) * (bar < 4 ? 0.85 : 1), eighth % 2 ? 0.34 : -0.34);
      });
    }
    if (lift) {
      for (const [eighth, note, long] of TUNE[bar - 6]) bell(from + eighth / 2, note, long, 1);
      brush(from + 1, 1.5, 0.06);
      brush(from + 3, 1.5, 0.06);
    }
    if (bar >= 4 && !last) for (let eighth = 1; eighth < 8; eighth += 2) brush(from + eighth / 2, 0.55, 0.028);
  }
  // The hook: one note on the logo, one on "Say it.", a chord on "Your website changes."
  for (const note of [65, 72]) pluck(0, note, 1.5, 0, 0.8);
  for (const note of [69, 76]) pluck(1, note, 1.5, 0, 0.6);
  for (const note of [65, 69, 72, 77]) pluck(2, note, 1.25, (note - 71) / 12, 0.9);
  // The last chord, on the logo, left to ring.
  kick(CLOSE.logo, 1.1);
  bass(CLOSE.logo, 41, BEATS - CLOSE.logo, 0.95);
  [53, 60, 65, 69, 72, 76, 79].forEach((note, step) => pluck(CLOSE.logo + step * 0.03, note, 1.15, (step - 3) / 6, 1.5));
  bell(CLOSE.logo + 0.02, 84, 10, 1.3);
  pad(CLOSE.logo, BEATS - CLOSE.logo, [53, 57, 60, 64, 67], 1, 0.12, 0.5);
  // While the close is read, a few notes come back, each softer.
  [[4, 77, 0.5], [4.5, 81, 0.42], [6, 76, 0.34], [6.5, 84, 0.28]].forEach(([after, note, gain], step) => pluck(CLOSE.logo + after, note, gain, step % 2 ? 0.3 : -0.3, 0.9));
  for (const { beat } of TAPS) tick(beat);

  // A small room: four combs and two all-passes a side.
  const out = [0, 1].map((side) => {
    const input = wet[side];
    const room = new Float64Array(LENGTH);
    for (const [ms, back] of [[29.7, 0.77], [37.1, 0.75], [41.1, 0.73], [43.7, 0.71]]) {
      const delay = Math.round(((ms + side * 0.9) / 1000) * RATE);
      const line = new Float64Array(LENGTH);
      let dull = 0;
      for (let i = 0; i < LENGTH; i += 1) {
        const tail = i >= delay ? line[i - delay] : 0;
        dull += 0.35 * (tail - dull);
        line[i] = input[i] + dull * back;
        room[i] += tail * 0.25;
      }
    }
    for (const [ms, back] of [[5, 0.7], [1.7, 0.7]]) {
      const delay = Math.round((ms / 1000) * RATE);
      const line = new Float64Array(LENGTH);
      for (let i = 0; i < LENGTH; i += 1) {
        const old = i >= delay ? line[i - delay] : 0;
        line[i] = room[i] + old * back;
        room[i] = old - line[i] * back;
      }
    }
    return dry[side].map((value, i) => value + room[i] * 0.55);
  });

  // The breath: everything falls away over the last beat before the final chord. Then a soft ceiling, and a fade at the very end.
  const hush = (CLOSE.logo - 1) * BEAT;
  const hit = CLOSE.logo * BEAT;
  for (const channel of out) {
    for (let i = 0; i < LENGTH; i += 1) {
      const t = i / RATE;
      let level = 1;
      if (t >= hush && t < hit) level = Math.max(0.012, 1 - (t - hush) / 0.13);
      level *= Math.min(1, (SECONDS - t) / 0.7);
      channel[i] = Math.tanh(channel[i] * level * 1.15) / 1.15;
    }
  }
  return out;
}

export function wav([left, right]) {
  const file = Buffer.alloc(44 + left.length * 4);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + left.length * 4, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(2, 22);
  file.writeUInt32LE(RATE, 24);
  file.writeUInt32LE(RATE * 4, 28);
  file.writeUInt16LE(4, 32);
  file.writeUInt16LE(16, 34);
  file.write("data", 36);
  file.writeUInt32LE(left.length * 4, 40);
  for (let i = 0; i < left.length; i += 1) {
    file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), 44 + i * 4);
    file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), 46 + i * 4);
  }
  return file;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(process.argv[2] ?? "music.wav", wav(compose()));
