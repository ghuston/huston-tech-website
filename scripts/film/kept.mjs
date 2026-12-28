// The asks the film makes and what a real model answered to each of their calls (kept.json, with where each answer came from).
import { readFileSync } from "node:fs";

export const kept = JSON.parse(readFileSync(new URL("./kept.json", import.meta.url), "utf8"));

/** A kept ask as the cases of tests/asks are written, one for each of its calls to the AI. */
export async function casesOf(id) {
  const { readCorpus } = await import("../../tests/asks/corpus.ts");
  const corpus = readCorpus();
  const base = corpus.find((entry) => entry.id === (id === "catering" ? "P2" : id));
  return kept[id].calls.map(({ kind, understood, reach }) => ({ ...base, kind, ask: kept[id].ask, ...(understood ? { understood, reach } : {}) }));
}
