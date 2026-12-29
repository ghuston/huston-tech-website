import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { camera } from "./film/camera.mjs";
import { BEATS, BREATHS, CHANGES, CLOSE, SAID, SHOTS, TAPS, WORDS, words } from "./film/timeline.mjs";

const kept = JSON.parse(readFileSync(new URL("./film/kept.json", import.meta.url), "utf8"));
const corpus = JSON.parse(readFileSync(new URL("../tests/asks/corpus.json", import.meta.url), "utf8"));

test("every cut of the film is on a beat, and the shots follow one another to the end", () => {
  for (const [step, shot] of SHOTS.entries()) {
    assert.ok(Number.isInteger(shot.from) && shot.from < BEATS);
    if (step) assert.ok(shot.from > SHOTS[step - 1].from);
  }
  for (const cut of ["wide", "tall"]) for (const shot of camera(cut)) assert.ok(Number.isInteger(shot.from) && Number.isInteger(shot.to) && shot.to > shot.from, `${cut}: ${shot.take} at ${shot.from}`);
});

test("a tap comes before each change", () => {
  for (const change of CHANGES) {
    assert.ok(TAPS.some((tap) => tap.beat === change.after), change.what);
    assert.ok(change.after < change.beat, change.what);
  }
});

test("the spoken sentence and every ask are the ones a real model was given", () => {
  assert.equal(SAID, kept[31].ask);
  assert.equal(BREATHS.reduce((sum, count) => sum + count, 0), words(SAID).length);
  assert.equal(kept[31].ask, corpus.cases.find((ask) => ask.id === "31").ask);
  // The plan was asked with the first answer's own reading of the sentence.
  const [first, plan] = kept.catering.calls;
  assert.deepEqual([plan.understood, plan.reach], [first.answer[0].input.understood, first.answer[0].input.reach]);
});

test("at most six big words are up at a time", () => {
  for (let beat = 0; beat < BEATS; beat += 0.5) {
    const up = WORDS.filter((entry) => beat >= entry.from && beat < entry.to).flatMap((entry) => entry.lines.join(" ").split(" "));
    assert.ok(up.length <= 6, `beat ${beat}: ${up.join(" ")}`);
  }
});

test("the page's text version has the film's words, in the film's order", () => {
  const { moments } = JSON.parse(readFileSync(new URL("../src/content/showcase-film.json", import.meta.url), "utf8"));
  const said = (list) => list.map((entry) => entry.lines.join(" ")).join(" ");
  const { price, then: [first, answer], hosting } = CLOSE.words;
  const big = [...new Set(WORDS.map(({ from }) => from))].filter((from) => from > 2).map((from) => said(WORDS.filter((entry) => entry.from === from)));
  // As sentences: in the picture the hosting line is small print, with no capital and no full stop.
  assert.deepEqual(moments.map((moment) => moment.words), [said(WORDS.filter(({ from }) => from <= 2)), `“${SAID}”`, ...big, [...price, first, ...answer, `${hosting[0].toUpperCase()}${hosting.slice(1)}.`].join(" ")]);
  assert.ok(moments.some(({ shows }) => shows.includes(kept.catering.ask)));
});
