"use client";

/**
 * The client questionnaire (docs/superpowers/specs/2026-12-26-client-questionnaire-design.md): one question to a screen,
 * saved as it goes, resumed from `#k=<key>` or this browser. The words and questions are data (src/content/start.ts).
 */
import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from "react";
import { useTurnstile } from "@/components/hl/useTurnstile";
import { providers } from "@/content/providers";
import { startQuestions, startUi } from "@/content/start";
import type { StartAnswer, StartScreen, StartWho } from "@/lib/start-types";
import { countOf, isAnswered, missingNeeded, resumeStep, screensOf, stepIndex, steps, type Step } from "./answers";
import * as api from "./api";
import { ChapterMark } from "./art/ChapterMark";
import { emptyDraft, keyFromHash, loadDraft, showKeyInAddress, type Draft } from "./draft";
import { FilesOffer, useUploads } from "./Files";
import { ChapterList, Progress } from "./Progress";
import { canReturnToReview, mergeEntry, taken } from "./resume";
import { Review } from "./Review";
import { ScreenBody } from "./Screen";
import { Button, focusNext, LinkButton, Tag } from "./ui";
import { useStartDraft } from "./useStartDraft";
import { Welcome } from "./Welcome";

type Phase = "boot" | "loading" | "openFailed" | "ready";
type Notice = "" | "noEmail" | "dead";

/** How long a chosen card shows its tick before the next screen. */
const ADVANCE_MS = 320;

const BOTTOM_KINDS = new Set<StartScreen["kind"]>(["choice", "pair", "verdict", "picks"]);

/** `badge` is the logo, drawn by the server page (it reads the brand files at build time). */
export function StartFlow({ email, badge }: { email: string; badge: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("boot");
  const [notice, setNotice] = useState<Notice>("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [needError, setNeedError] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [direction, setDirection] = useState<"on" | "back">("on");
  const [copied, setCopied] = useState(false);
  /** Where to take a client whose Send did not go: the message would otherwise sit out of sight. */
  const [problem, setProblem] = useState<{ id: string } | null>(null);
  /** The banner's sentence, put into a live region that was on the page before it. */
  const [announced, setAnnounced] = useState("");
  const moved = useRef(false);
  const advance = useRef<number | undefined>(undefined);
  const { containerRef: turnstileRef, start: startTurnstile, getToken, reset: resetTurnstile } = useTurnstile(providers.turnstileSiteKey, "start");

  const { draft, current, status, setStatus, replace, change, edit, moveTo, flush } = useStartDraft(() => setNotice("dead"));
  // Held here, so moving between the thanks and review screens during an upload loses nothing.
  const uploads = useUploads(draft.key, email, (file) => change({ files: [...current.current.files, file] }));
  const step: Step = (draft.begun ? steps[stepIndex(draft.at)] : undefined) ?? { id: "welcome" };

  const open = useCallback(
    async (key: string, stored: Draft | null) => {
      const answer = await api.readEntry(key);
      const same = stored?.key === key ? stored : null;
      if (answer.ok) {
        replace(mergeEntry(answer, key, same));
        showKeyInAddress(key);
        setPhase("ready");
        void flush();
      } else if (answer.status === 401 && stored?.key && stored.key !== key) {
        // A dead link must not cost this device the questionnaire it already holds.
        const own = await api.readEntry(stored.key);
        replace(own.ok ? mergeEntry(own, stored.key, stored) : stored);
        showKeyInAddress(stored.key);
        if (!own.ok) setStatus("device");
        setNotice("dead");
        setPhase("ready");
        if (own.ok) void flush();
      } else if (answer.status === 401) {
        replace({ ...(stored ?? emptyDraft), key: null, begun: false, sent: [], files: [], base: "", seenReview: false, at: "welcome", dirty: true });
        showKeyInAddress(null);
        setNotice("dead");
        setPhase("ready");
      } else if (same?.begun) {
        replace(same);
        showKeyInAddress(key);
        setStatus("device");
        setPhase("ready");
      } else {
        setPhase("openFailed");
      }
    },
    [flush, replace, setStatus],
  );

  const resume = useCallback(() => {
    const stored = loadDraft();
    const key = keyFromHash(window.location.hash) ?? stored?.key ?? null;
    if (key) {
      setPhase("loading");
      void open(key, stored);
    } else {
      if (stored) replace(stored);
      setPhase("ready");
    }
  }, [open, replace]);

  useEffect(() => {
    // Read after the first paint, so the server's welcome and the browser's first render match.
    const timer = window.setTimeout(resume, 0);
    const otherLink = () => {
      const key = keyFromHash(window.location.hash);
      if (key && key !== current.current.key) window.location.reload();
    };
    window.addEventListener("hashchange", otherLink);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", otherLink);
    };
  }, [resume, current]);

  useEffect(() => {
    const message = problem && document.getElementById(problem.id);
    message?.focus({ preventScroll: true });
    message?.scrollIntoView({ block: "center" });
  }, [problem]);

  useEffect(() => {
    const words = notice === "dead" ? startUi.deadLink : notice === "noEmail" ? startUi.noEmail : "";
    // Not when focus has just gone to the banner: that reads it out already.
    const timer = window.setTimeout(() => setAnnounced(document.activeElement?.id === "start-notice" ? "" : words), 100);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Focus follows every move to the new question, so a screen reader hears it and a keyboard starts there.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("start-question")?.focus({ preventScroll: true });
  }, [step.id, phase]);

  const go = useCallback(
    (id: string, way: "on" | "back" = "on") => {
      window.clearTimeout(advance.current);
      moved.current = true;
      setDirection(way);
      setNeedError(false);
      setFailure("");
      setShowMissing(false);
      moveTo(id);
      void flush();
    },
    [moveTo, flush],
  );

  useEffect(() => () => window.clearTimeout(advance.current), []);

  const index = stepIndex(step.id);
  const nextId = steps[index + 1]?.id ?? "review";
  const back = () => go(steps[index - 1]?.id ?? "welcome", "back");

  async function begin(trap: string) {
    if (busy) return;
    if (current.current.begun) return go(resumeStep(current.current.answers));
    setBusy(true);
    setFailure("");
    const who = current.current.who;
    const trimmed = { business: who.business.trim(), firstName: who.firstName.trim(), email: who.email.trim() };
    const token = await getToken();
    const answer = token ? await api.begin(trimmed, token, trap) : null;
    resetTurnstile();
    setBusy(false);
    if (!answer?.ok) return setFailure(answer?.message ?? startUi.welcome.errors.start);
    const had = Object.keys(current.current.answers).length > 0;
    edit({ key: answer.key, begun: true, who: trimmed, base: "" });
    change({ dirty: had });
    showKeyInAddress(answer.key);
    setNotice(answer.key && !answer.emailed ? "noEmail" : "");
    setStatus("");
    go(had ? resumeStep(current.current.answers) : (startQuestions.screens[0]?.id ?? "review"));
  }

  function missing(): { id: string; label: string }[] {
    return missingNeeded(current.current.who, current.current.answers).map((id) => {
      const screen = startQuestions.screens.find((s) => s.id === id);
      return screen ? { id, label: screen.label.toLowerCase() } : { id: "welcome", label: startUi.welcome[id as keyof StartWho].toLowerCase() };
    });
  }

  /** Only on the review: a client who has gone on to another screen meanwhile may be typing there. */
  const show = (id: string) => {
    if (current.current.at === "review") setProblem({ id });
  };

  async function send() {
    if (busy) return;
    if (missing().length > 0) {
      setShowMissing(true);
      return show("start-missing");
    }
    setBusy(true);
    setFailure("");
    const { key, who, answers, updatedAt } = current.current;
    const token = key ? null : await getToken();
    const answer = key || token ? await api.send(key, { version: startQuestions.version, answers, who, ...(token ? { turnstileToken: token } : {}) }) : null;
    if (!key) resetTurnstile();
    setBusy(false);
    // A link that no longer opens gets the same way out it gets on a save: the banner's "Start again".
    if (answer && !answer.ok && answer.status === 401) {
      setNotice("dead");
      return show("start-notice");
    }
    if (!answer?.ok) {
      // Refused for now, but the answers were stored.
      if (answer?.updatedAt) change(taken(current.current, updatedAt, answer.updatedAt));
      setFailure(answer?.message ?? startUi.review.failed);
      return show("start-failure");
    }
    // Anything typed while the Send was on its way has not been sent, and stays to be saved. So does everything when
    // the Worker could not keep it (no stamp came back).
    change({
      sent: [...current.current.sent, new Date().toISOString()],
      filesOffered: answer.filesOffered,
      ...(answer.updatedAt ? taken(current.current, updatedAt, answer.updatedAt) : !key && current.current.updatedAt === updatedAt ? { dirty: false } : {}),
    });
    go("thanks");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/start#k=${draft.key}`);
      setCopied(true);
    } catch {
      document.getElementById("start-link")?.focus();
    }
  }

  const screen = "screen" in step ? step.screen : null;
  const chapter = "chapter" in step ? step.chapter : null;
  const info = startQuestions.chapters.find((c) => c.number === chapter);
  const list = chapter === null ? [] : screensOf(chapter);
  const position = screen ? list.findIndex((s) => s.id === screen.id) + 1 : list.length;
  // A chapter's closing moment counts as its last screen did.
  const counted = screen ?? list[list.length - 1];
  const count = counted ? countOf(counted) : { question: 1, questions: 1 };
  const run = screen && count.run ? { name: startUi.runs[count.run.kind], n: count.run.n, total: count.run.total } : undefined;
  const doneThrough = "end" in step ? step.chapter : step.id === "review" || step.id === "thanks" ? startQuestions.chapters.length : (chapter ?? 1) - 1;
  const statusWords = status === "saved" ? startUi.saved : status === "device" ? startUi.savedDevice : "";
  const slide = direction === "on" ? "starting:translate-x-6" : "starting:-translate-x-6";
  const body = `flex flex-1 flex-col transition-transform duration-(--duration-panel) ${slide}`;
  const files = (
    <FilesOffer
      offered={draft.filesOffered}
      fileKey={draft.key}
      email={email}
      files={draft.files}
      uploads={uploads}
    />
  );

  const banner =
    notice === "dead" ? (
      <div id="start-notice" tabIndex={-1} role="group" aria-labelledby="start-notice-words" className="mb-4 rounded-card bg-tint p-4 text-label">
        <p id="start-notice-words">{startUi.deadLink}</p>
        {step.id !== "welcome" ? (
          <LinkButton
            onClick={() => {
              setNotice("");
              moved.current = true;
              change({ key: null, begun: false, at: "welcome", sent: [], files: [], dirty: true });
              showKeyInAddress(null);
            }}
          >
            {startUi.startAgain}
          </LinkButton>
        ) : null}
      </div>
    ) : notice === "noEmail" && draft.key ? (
      <div className="mb-4 rounded-card bg-tint p-4 text-label">
        <p>{startUi.noEmail}</p>
        <input
          id="start-link"
          readOnly
          aria-label={startUi.linkLabel}
          value={`${window.location.origin}/start#k=${draft.key}`}
          onFocus={(e) => e.target.select()}
          className="mt-2 h-11 w-full rounded-field border border-ink-2 bg-white px-3 text-small"
        />
        <div className="mt-2 flex items-center gap-5">
          <Button primary onClick={copyLink}>
            {copied ? startUi.copied : startUi.copyLink}
          </Button>
          <LinkButton
            onClick={() => {
              setNotice("");
              focusNext();
            }}
          >
            {startUi.dismiss}
          </LinkButton>
        </div>
      </div>
    ) : null;

  let view: React.ReactNode;
  if (phase === "loading" || phase === "openFailed") {
    view = (
      <div className="flex flex-1 flex-col justify-center gap-5 px-5 py-10 text-center">
        <h1 id="start-question" tabIndex={-1} className="font-ui text-head font-bold leading-head outline-none">
          {phase === "loading" ? startUi.opening : startUi.openFailed}
        </h1>
        {phase === "openFailed" ? (
          <Button
            primary
            onClick={() => {
              moved.current = true;
              resume();
            }}
          >
            {startUi.tryAgain}
          </Button>
        ) : null}
      </div>
    );
  } else if (step.id === "welcome") {
    view = (
      <div className="flex flex-1 flex-col px-5 pt-6 pb-8 split:p-0">
        <div className="mb-5 split:hidden">{badge}</div>
        {banner}
        <Welcome
          who={draft.who}
          begun={draft.begun}
          busy={busy}
          failure={failure}
          email={email}
          onFocus={startTurnstile}
          onChange={(who) => edit({ who })}
          onGo={(trap) => void begin(trap)}
        />
      </div>
    );
  } else if (screen && info && chapter !== null) {
    const submit = (event: SyntheticEvent) => {
      event.preventDefault();
      if (screen.needed && !isAnswered(screen, current.current.answers)) {
        setNeedError(true);
        document.getElementById(`q-${screen.id}`)?.focus();
        return;
      }
      go(nextId);
    };
    const onChange = (value: StartAnswer) => {
      setNeedError(false);
      edit({ answers: { ...current.current.answers, [screen.id]: value } });
    };
    const onAdvance = () => {
      window.clearTimeout(advance.current);
      advance.current = window.setTimeout(() => go(nextId), ADVANCE_MS);
    };
    view = (
      <form noValidate onSubmit={submit} className="flex flex-1 flex-col">
        <div className="px-5 pt-4 split:p-0">
          <Progress chapter={chapter} filled={position / list.length} question={count.question} questions={count.questions} run={run} status={statusWords} />
          {canReturnToReview(draft) ? <LinkButton onClick={() => go("review", "back")}>{startUi.toReview}</LinkButton> : null}
        </div>
        <div key={step.id} className={`${body} px-5 pt-4 pb-5 split:px-0`}>
          {banner}
          {position === 1 ? <p className="mb-3 font-voice text-question italic text-rust">{info.opens}</p> : null}
          <div className="flex items-center gap-3">
            <Tag needed={Boolean(screen.needed)} />
            {run ? (
              <p aria-hidden="true" className="flex gap-2 font-ui text-fine text-ink-2">
                <span className="font-semibold">{run.name}</span>
                <span>{startUi.stepOf.replace("{n}", String(run.n)).replace("{total}", String(run.total))}</span>
              </p>
            ) : null}
          </div>
          <h1
            id="start-question"
            tabIndex={-1}
            className={`mt-3 font-ui font-bold leading-head outline-none ${screen.question.length > 70 ? "text-title-sm" : "text-head"}`}
          >
            {screen.question}
          </h1>
          {screen.hint ? <p className="mt-2 text-body text-ink-2">{screen.hint}</p> : null}
          <div className={BOTTOM_KINDS.has(screen.kind) ? "my-auto py-4 split:my-0" : "pt-5"}>
            <ScreenBody screen={screen} answer={draft.answers[screen.id]} onChange={onChange} onAdvance={onAdvance} error={needError ? startUi.mustNeed : undefined} />
          </div>
        </div>
        <Bar>
          <Button key="back" onClick={back} className="px-4">
            {startUi.back}
          </Button>
          {screen.needed ? (
            <p className="flex-1 text-center font-ui text-label font-medium text-ink-2">{startUi.mustNeed}</p>
          ) : (
            <Button key="skip" onClick={() => go(nextId)} className="flex-1">
              {startUi.skip}
            </Button>
          )}
          <Button key="next" type="submit" primary className="flex-1">
            {startUi.next}
          </Button>
        </Bar>
      </form>
    );
  } else if ("end" in step && info) {
    view = (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          go(nextId);
        }}
        className="flex flex-1 flex-col"
      >
        <div className="px-5 pt-4 split:p-0">
          <Progress chapter={step.chapter} filled={1} question={count.questions} questions={count.questions} status={statusWords} />
          {canReturnToReview(draft) ? <LinkButton onClick={() => go("review", "back")}>{startUi.toReview}</LinkButton> : null}
        </div>
        <div key={step.id} className="flex flex-1 flex-col items-center justify-center gap-7 px-5 py-8 text-center">
          <div className="size-40 rounded-pill bg-tint p-8 transition-transform duration-(--duration-enter) starting:-rotate-180 starting:scale-50">
            <ChapterMark chapter={step.chapter} />
          </div>
          <h1 id="start-question" tabIndex={-1} className="max-w-title font-voice text-head-lg font-normal italic leading-hero text-rust outline-none">
            {info.closes}
          </h1>
        </div>
        <Bar>
          <Button key="back" onClick={back} className="px-4">
            {startUi.back}
          </Button>
          <Button key="next" type="submit" primary className="flex-1">
            {startUi.next}
          </Button>
        </Bar>
      </form>
    );
  } else if (step.id === "review") {
    const gaps = showMissing ? missing() : [];
    view = (
      <div key="review" className="flex flex-1 flex-col">
        <div className={`${body} px-5 pt-6 pb-5 split:p-0`}>
          {banner}
          <h1 id="start-question" tabIndex={-1} className="font-ui text-head-lg font-bold leading-head outline-none">
            {startUi.review.title}
          </h1>
          <div className="mt-5">
            <Review answers={draft.answers} onEdit={(id) => go(id, "back")} />
          </div>
          {gaps.length ? (
            <div id="start-missing" tabIndex={-1} role="group" aria-labelledby="start-missing-words" className="mt-4 rounded-card border border-rust bg-white p-4">
              <p id="start-missing-words" className="text-label text-rust">{startUi.review.missing}</p>
              {gaps.map((gap) => (
                <p key={gap.label}>
                  <LinkButton onClick={() => go(gap.id, "back")}>{startUi.review.fix.replace("{what}", gap.label)}</LinkButton>
                </p>
              ))}
            </div>
          ) : null}
          {draft.sent.length ? <div className="mt-8">{files}</div> : null}
          {/* Not an alert: focus goes to it, and it would be read twice. */}
          <p id="start-failure" tabIndex={-1} className="mt-3 text-label text-rust">
            {failure}
          </p>
        </div>
        <Bar>
          <Button onClick={() => go(`end-${startQuestions.chapters.length}`, "back")} className="px-4">
            {startUi.back}
          </Button>
          <Button primary busy={busy} onClick={() => void send()} className="flex-1">
            {busy ? startUi.review.sending : draft.sent.length ? startUi.review.update : startUi.review.send}
          </Button>
        </Bar>
      </div>
    );
  } else {
    view = (
      <div key="thanks" className={`${body} px-5 pt-8 pb-8 split:p-0`}>
        <div aria-hidden="true" className="size-20 rounded-pill bg-green p-5 text-white transition-transform duration-(--duration-enter) starting:scale-0">
          <svg viewBox="0 0 16 16" className="size-full fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 8.5l3.2 3.2L13 4.8" />
          </svg>
        </div>
        <h1 id="start-question" tabIndex={-1} className="mt-5 font-ui text-head-lg font-bold leading-head outline-none">
          {draft.sent.length > 1 ? startUi.thanks.updated : startUi.thanks.title}
        </h1>
        <div className="mt-8">{files}</div>
        <div className="mt-8">
          <LinkButton onClick={() => go("review", "back")}>{startUi.thanks.look}</LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col split:items-center split:justify-center split:px-6 split:py-10">
      <div className="flex w-full flex-1 flex-col split:max-w-figure split:flex-none split:flex-row split:gap-10 split:rounded-panel split:bg-white split:p-10 split:shadow-card">
        <aside className="hidden w-52 shrink-0 split:block">
          <div className="mb-6">{badge}</div>
          <ChapterList chapter={chapter ?? (step.id === "welcome" ? 1 : startQuestions.chapters.length)} doneThrough={doneThrough} />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col [&_:is(input,textarea,button,a)]:scroll-mb-28 split:min-h-[36rem]">{view}</div>
      </div>
      <div role="status" className="sr-only">
        {announced}
      </div>
      {/* Turnstile draws here only if Cloudflare needs the client to click. One box for the whole visit. */}
      <div ref={turnstileRef} className="flex justify-center not-empty:p-4" />
    </div>
  );
}

/**
 * Back, Skip and Next, always in the thumb's reach. Each button has its own key: without one React would turn the Skip
 * just clicked into the next screen's Next while the click is still running, and the form would submit a second time.
 */
function Bar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 flex items-center gap-3 border-t border-hairline bg-silver/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] split:static split:mt-4 split:border-0 split:bg-transparent split:px-0 split:pb-0">
      {children}
    </div>
  );
}
