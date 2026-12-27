/**
 * The draft and its saving (spec section 4): every change is written to this browser at once, and the whole answer set
 * goes to the Worker when the client moves on. A failed save stays "not saved yet" and is tried again on the next move.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { startQuestions } from "@/content/start";
import * as api from "./api";
import { emptyDraft, storeDraft, type Draft } from "./draft";
import { seenAfterMove } from "./resume";

/** Quick taps are gathered: the store takes one write a second for a key, and the route 40 a minute. */
const GAP_MS = 1500;

export type SaveStatus = "" | "saved" | "device";

export function useStartDraft(onDeadKey: () => void) {
  const current = useRef<Draft>(emptyDraft);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [status, setStatus] = useState<SaveStatus>("");
  const inflight = useRef(false);
  const again = useRef(false);
  const lastStart = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const dead = useRef(onDeadKey);
  useEffect(() => {
    dead.current = onDeadKey;
  });

  const replace = useCallback((next: Draft) => {
    current.current = next;
    storeDraft(next);
    setDraft(next);
  }, []);

  /** A change that is not an answer (where the client is, what was sent). */
  const change = useCallback((patch: Partial<Draft>) => replace({ ...current.current, ...patch }), [replace]);

  /** A change to the answers or the welcome boxes. */
  const edit = useCallback((patch: Partial<Draft>) => change({ ...patch, updatedAt: new Date().toISOString(), dirty: true }), [change]);

  /** A move to another step, remembering that the review has been seen. */
  const moveTo = useCallback((at: string) => change({ at, seenReview: seenAfterMove(current.current, at) }), [change]);

  const flush = useCallback(
    async function run(): Promise<void> {
      const now = current.current;
      if (!now.begun) return;
      if (!now.key) return setStatus("device");
      if (!now.dirty) return setStatus("saved");
      if (inflight.current) {
        again.current = true;
        return;
      }
      window.clearTimeout(timer.current);
      const wait = lastStart.current + GAP_MS - Date.now();
      if (wait > 0) {
        timer.current = window.setTimeout(() => void run(), wait);
        return;
      }
      inflight.current = true;
      lastStart.current = Date.now();
      const stamp = now.updatedAt;
      const answer = await api.save(now.key, { version: startQuestions.version, answers: now.answers, who: now.who });
      inflight.current = false;
      if (answer.ok) {
        const unchanged = current.current.updatedAt === stamp;
        change({ base: answer.updatedAt, ...(unchanged ? { dirty: false, updatedAt: answer.updatedAt } : {}) });
        setStatus("saved");
      } else {
        setStatus("device");
        if (answer.status === 401) dead.current();
      }
      const more = again.current;
      again.current = false;
      if (more && answer.ok) void run();
    },
    [change],
  );

  useEffect(() => {
    const leaving = () => {
      const now = current.current;
      if (now.key && now.dirty) void api.save(now.key, { version: startQuestions.version, answers: now.answers, who: now.who }, true);
    };
    window.addEventListener("pagehide", leaving);
    return () => {
      window.removeEventListener("pagehide", leaving);
      window.clearTimeout(timer.current);
    };
  }, []);

  return { draft, current, status, setStatus, replace, change, edit, moveTo, flush };
}
