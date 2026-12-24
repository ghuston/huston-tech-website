"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { field } from "@/edit-mode/markers";
import type { ContentOf } from "@/blocks/schema";
import { bookFields } from "./fields";
import { dayFromIso, longDate, looksLikeEmail, makeBookingNumber, money, normalizeCode, partyLimit, priceAmount, seatsLeft, shortDate, timesOn, upcomingDays, WEEKDAYS, MONTHS } from "../logic";
import { useToday } from "../useToday";
import { PriceText } from "../PriceText";
import { getServerShelf, getShelf, spend, subscribe } from "../store";

type Content = ContentOf<typeof bookFields>;
type Step = 1 | 2 | 3 | 4 | 5 | 6;
type Booking = { number: string; className: string; day: string; time: string; party: number; subtotal: number; discount: number; total: number; code: string | null; left: number };

const NEXT = [null, "toWhen", "toParty", "toDetails", "toReview", "confirmButton"] as const satisfies readonly (keyof Content["words"] | null)[];
const RAIL = ["stepClass", "stepWhen", "stepParty", "stepDetails", "stepReview"] as const;

/** Each class ticket's name and price as the classes section shows them now: the one home of a price. */
function readPrices(): string {
  return JSON.stringify([...document.querySelectorAll("[data-op-price]")].map((node) => [node.getAttribute("data-op-price"), node.textContent]));
}
function watchPrices(onChange: () => void): () => void {
  const section = document.querySelector(".op-classes");
  if (section === null) return () => undefined;
  const observer = new MutationObserver(onChange);
  observer.observe(section, { childList: true, subtree: true, characterData: true });
  return () => observer.disconnect();
}

/**
 * The working booking (docs/demos.md). Five steps and a confirmation, all in the browser: a class, a day and time from
 * the next two weeks (made-up seats), a party size, a name and email, a review with an optional gift certificate code, then a
 * printed ticket. It has no `action`, no fetch and no storage, and it says so on every screen. Step buttons are `type="button"`
 * except the one submit, which `onSubmit` routes by step with `preventDefault`.
 */
export function Booker({ content }: { content: Content }) {
  const { classes, words } = content;
  const uid = useId();
  const stamp = useToday();
  const shelf = useSyncExternalStore(subscribe, getShelf, getServerShelf);

  const [step, setStep] = useState<Step>(1);
  const [cls, setCls] = useState<number | null>(null);
  const [iso, setIso] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [party, setParty] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [codeInput, setCodeInput] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [applied, setApplied] = useState<string | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [slide, setSlide] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [seenNonce, setSeenNonce] = useState(shelf.nonce);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const focusNext = useRef(false);
  const keepScroll = useRef(false);
  const stepRef = useRef<Step>(1);
  const codeFocus = useRef<"remove" | "input" | null>(null);
  const removeRef = useRef<HTMLButtonElement>(null);

  const priceKey = useSyncExternalStore(watchPrices, readPrices, () => "[]");
  const prices = useMemo(() => JSON.parse(priceKey) as [string, string][], [priceKey]);
  // Each class's price is its ticket's. While both lists are the same length a renamed ticket is found by its place; otherwise a class without a ticket has no price and is not offered.
  const priceText = (name: string, index: number) => (prices.find(([ticket]) => ticket === name) ?? (prices.length === classes.length ? prices[index] : undefined))?.[1] ?? "";

  const offered = (index: number) => prices.length === 0 || priceText(classes[index]?.name ?? "", index) !== "";

  const item = cls === null || !offered(cls) ? null : (classes[cls] ?? null);
  const price = item === null || cls === null ? 0 : priceAmount(priceText(item.name, cls));
  const days = useMemo(() => (stamp === null ? [] : upcomingDays(stamp)), [stamp]);
  const day = iso === null ? null : dayFromIso(iso);
  const times = item !== null && day !== null ? timesOn(item, day.weekday) : [];
  const left = item !== null && iso !== null && time !== null ? seatsLeft(item, iso, time) : 0;
  const limit = partyLimit(left);
  const subtotal = price * party;
  const certificate = applied === null ? undefined : shelf.certificates.find((c) => c.code === applied);
  const discount = certificate === undefined ? 0 : Math.min(certificate.remaining, subtotal);
  const total = subtotal - discount;
  const codeValue = codeInput ?? shelf.suggested ?? "";

  // "Use it in the booking above" starts the field again with the certificate it just made, even if something else was typed.
  if (seenNonce !== shelf.nonce) {
    setSeenNonce(shelf.nonce);
    setCodeInput(null);
    setCodeError(null);
  }

  // Moving between steps puts focus on the new step's heading; the first render and typing never do.
  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  // Applying a code removes the Apply button and removing it removes the Remove button, so focus moves to the control that replaces it.
  useEffect(() => {
    if (codeFocus.current === "remove") removeRef.current?.focus();
    else if (codeFocus.current === "input") codeRef.current?.focus();
    codeFocus.current = null;
  }, [applied]);

  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    headingRef.current?.focus({ preventScroll: keepScroll.current });
    keepScroll.current = false;
  }, [step]);

  // The ticket links in the classes section carry data-op-class: choosing one opens this booking at the day step.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[data-op-class]") : null;
      if (link === null) return;
      const index = classes.findIndex((c) => c.name === link.getAttribute("data-op-class"));
      if (index < 0) return;
      setCls(index);
      setIso(null);
      setTime(null);
      setStepError(null);
      if (stepRef.current === 6) {
        setApplied(null);
        setBooking(null);
      }
      if (stepRef.current !== 2) {
        setSlide(true);
        focusNext.current = true;
        keepScroll.current = true;
      }
      setStep(2);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [classes]);

  function go(next: Step) {
    focusNext.current = true;
    keepScroll.current = false;
    setStepError(null);
    setLimitHit(false);
    setSlide(true);
    setStep(next);
  }

  function chooseClass(index: number) {
    if (index === cls) return;
    setCls(index);
    setIso(null);
    setTime(null);
    setStepError(null);
  }

  function chooseDay(nextIso: string) {
    setIso(nextIso);
    setStepError(null);
    const options = item === null ? [] : timesOn(item, dayFromIso(nextIso).weekday);
    const only = options.length === 1 ? options[0] : undefined;
    const auto = only !== undefined && item !== null && seatsLeft(item, nextIso, only) > 0 ? only : null;
    setTime(auto);
    if (auto !== null && item !== null) setParty((p) => Math.min(p, Math.max(1, partyLimit(seatsLeft(item, nextIso, auto)))));
  }

  function chooseTime(next: string) {
    setTime(next);
    setStepError(null);
    if (item !== null && iso !== null) setParty((p) => Math.min(p, Math.max(1, partyLimit(seatsLeft(item, iso, next)))));
  }

  function applyCode() {
    const code = normalizeCode(codeValue);
    const fail = (text: string) => {
      setCodeError(text);
      codeRef.current?.focus();
    };
    if (code === "") {
      fail(words.codeEmpty);
      return;
    }
    const found = shelf.certificates.find((c) => c.code === code);
    if (found === undefined) {
      fail(words.codeUnknown);
      return;
    }
    if (found.remaining <= 0) {
      fail(words.codeUsed);
      return;
    }
    setCodeError(null);
    codeFocus.current = "remove";
    setApplied(code);
  }

  function checkDetails(): boolean {
    const next: { name?: string; email?: string } = {};
    if (name.trim() === "") next.name = words.nameError;
    if (!looksLikeEmail(email)) next.email = words.emailError;
    setErrors(next);
    if (next.name !== undefined) nameRef.current?.focus();
    else if (next.email !== undefined) emailRef.current?.focus();
    return next.name === undefined && next.email === undefined;
  }

  function confirm() {
    if (item === null || day === null || time === null) return;
    if (certificate !== undefined && discount > 0) spend(certificate.code, discount);
    setBooking({
      number: makeBookingNumber(Math.random),
      className: item.name,
      day: longDate(day),
      time,
      party,
      subtotal,
      discount,
      total,
      code: certificate === undefined ? null : certificate.code,
      left: certificate === undefined ? 0 : certificate.remaining - discount,
    });
    go(6);
  }

  function restart() {
    setCls(null);
    setIso(null);
    setTime(null);
    setParty(1);
    setName("");
    setEmail("");
    setNote("");
    setErrors({});
    setCodeInput(null);
    setCodeError(null);
    setApplied(null);
    setBooking(null);
    go(1);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1 && item === null) setStepError(words.nextClassError);
    else if (step === 2 && (iso === null || time === null || left <= 0)) setStepError(words.nextWhenError);
    else if (step === 1) go(2);
    else if (step === 2) go(3);
    else if (step === 3) go(4);
    else if (step === 4 && checkDetails()) go(5);
    else if (step === 5) confirm();
  }

  function codeKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyCode();
  }

  // Only words Edit mode can change in place carry a mark; the rest only show after a step or are built from a count (tn in fields.ts).
  const w = (key: keyof Content["words"]) => ("editInPlace" in bookFields.words.fields[key] ? {} : field(`/words/${key}`));
  const seatText = (n: number) => (n <= 0 ? words.soldOut : n === 1 ? words.oneSeatLeft : `${n} ${words.seatsLeft}`);
  const nextLabel = step === 6 ? null : NEXT[step];
  const heads = [null, "headClass", "headWhen", "headParty", "headDetails", "headReview"] as const;
  const barLine = item === null ? "" : [item.name, day === null ? null : shortDate(day), time, step >= 3 ? `${party}` : null].filter((x) => x !== null).join(", ");
  const personWord = party === 1 ? words.personWord : words.peopleWord;

  if (step === 6 && booking !== null) {
    return (
      <div className="op-bk op-bk-done">
        <div className={`op-done${slide ? " op-step-slide" : ""}`}>
          <h3 ref={headingRef} tabIndex={-1} className="op-step-title op-done-title">
            {words.confirmHeading}
          </h3>
          <p className="op-p">{words.confirmLead}</p>
          <div className="op-ticket-stage">
            <article className="op-ticket" aria-label={`${words.ticketNumber} ${booking.number}`}>
              <div className="op-ticket-spot">
                <p className="op-ticket-label">{words.ticketNumber}</p>
                <p className="op-ticket-no">{booking.number}</p>
              </div>
              <div className="op-ticket-main">
                <p className="op-ticket-class">{booking.className}</p>
                <dl className="op-ticket-rows">
                  <div>
                    <dt>{words.rowDay}</dt>
                    <dd>{booking.day}</dd>
                  </div>
                  <div>
                    <dt>{words.rowTime}</dt>
                    <dd>{booking.time}</dd>
                  </div>
                  <div>
                    <dt>{words.rowParty}</dt>
                    <dd>{booking.party}</dd>
                  </div>
                </dl>
              </div>
              <div className="op-ticket-stub">
                <div className="op-ticket-bars" aria-hidden="true" />
                <p className="op-ticket-total">
                  <span>{words.totalLabel}</span> <strong>{money(booking.total)}</strong>
                </p>
              </div>
            </article>
          </div>
          {booking.code !== null ? (
            <p className="op-p op-soft">
              {words.certificateLabel} {booking.code}: {money(booking.discount)}. {money(booking.left)} left on it.
            </p>
          ) : null}
          <p className="op-honest">This was a demo. Nothing was charged and no email was sent.</p>
          <p className="op-p op-soft">{words.address}</p>
          <p className="op-action-row">
            <button type="button" className="op-button demo-press" onClick={restart}>
              {words.another}
            </button>
            <a className="op-button op-button-ghost demo-press" href="#gift-certificates">
              {words.gift}
            </a>
          </p>
        </div>
      </div>
    );
  }

  const title = heads[step === 6 ? 5 : step] ?? "headClass";
  return (
    <form className="op-bk" onSubmit={onSubmit} noValidate>
      <div className="op-bk-main">
        <ol className="op-rail" aria-label={words.railLabel}>
          {RAIL.map((key, index) => {
            const n = index + 1;
            const state = n < step ? "done" : n === step ? "now" : "next";
            const inner = (
              <>
                <span className="op-rail-n" aria-hidden="true">
                  {n}
                </span>
                <span className="op-rail-l" {...w(key)}>
                  {words[key]}
                </span>
              </>
            );
            return (
              <li key={key} data-state={state} aria-current={state === "now" ? "step" : undefined}>
                {state === "done" ? (
                  <button type="button" className="op-rail-btn" onClick={() => go(n as Step)}>
                    {inner}
                  </button>
                ) : (
                  <span className="op-rail-btn">{inner}</span>
                )}
              </li>
            );
          })}
        </ol>

        <div key={step} className={`op-step${slide ? " op-step-slide" : ""}`}>
          <h3 ref={headingRef} tabIndex={-1} id={`${uid}-h`} className="op-step-title" {...w(title)}>
            {words[title]}
          </h3>

          {step === 1 ? (
            <fieldset className="op-fieldset op-picks" aria-labelledby={`${uid}-h`}>
              {classes.map((c, index) => offered(index) && (
                <label key={index} className="op-pick" data-on={cls === index ? "" : undefined}>
                  <input type="radio" name={`${uid}-class`} checked={cls === index} onChange={() => chooseClass(index)} />
                  <span className="op-pick-top">
                    <span className="op-pick-name" {...field(`/classes/${index}/name`)}>
                      {c.name}
                    </span>
                    <span className="op-pick-price">
                      <PriceText text={priceText(c.name, index)} /> <span className="op-pick-per" {...w("perPerson")}>{words.perPerson}</span>
                    </span>
                  </span>
                  <span className="op-pick-make" {...field(`/classes/${index}/make`)}>
                    {c.make}
                  </span>
                  <span className="op-pick-meta">
                    <span {...field(`/classes/${index}/length`)}>{c.length}</span>
                    <span>
                      <span>{c.seats}</span> <span {...w("seatsPerClass")}>{words.seatsPerClass}</span>
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          ) : null}

          {step === 2 && item !== null ? (
            <div className="op-when">
              <fieldset className="op-fieldset">
                <legend className="op-label" {...w("dayLegend")}>
                  {words.dayLegend}
                </legend>
                <div className="op-strip">
                  {days.map((d) => {
                    const runs = timesOn(item, d.weekday).length > 0;
                    return (
                      <label key={d.iso} className="op-day" data-on={iso === d.iso ? "" : undefined} data-off={runs ? undefined : ""}>
                        <input type="radio" name={`${uid}-day`} value={d.iso} checked={iso === d.iso} disabled={!runs} onChange={() => chooseDay(d.iso)} />
                        <span className="op-vh">{longDate(d)}</span>
                        <span className="op-day-wk" aria-hidden="true">
                          {WEEKDAYS[d.weekday]}
                        </span>
                        <span className="op-day-n" aria-hidden="true">
                          {d.dom}
                        </span>
                        <span className="op-day-sub" aria-hidden="true">
                          {runs ? MONTHS[d.month] : words.noClass}
                        </span>
                        {runs ? null : <span className="op-vh">, {words.noClass}</span>}
                      </label>
                    );
                  })}
                </div>
                <p className="op-hint" {...w("stripHint")}>
                  {words.stripHint}
                </p>
              </fieldset>
              <fieldset className="op-fieldset">
                <legend className="op-label" {...w("timesLegend")}>
                  {words.timesLegend}
                </legend>
                {times.length === 0 ? (
                  <p className="op-hint" {...w("timesEmpty")}>
                    {words.timesEmpty}
                  </p>
                ) : (
                  <div className="op-times">
                    {times.map((t) => {
                      const n = iso === null ? 0 : seatsLeft(item, iso, t);
                      return (
                        <label key={t} className="op-time" data-on={time === t ? "" : undefined} data-off={n <= 0 ? "" : undefined}>
                          <input type="radio" name={`${uid}-time`} value={t} checked={time === t} disabled={n <= 0} onChange={() => chooseTime(t)} />
                          <span className="op-time-t">{t}</span>
                          <span className="op-time-s" data-low={n > 0 && n <= 2 ? "" : undefined}>
                            {seatText(n)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </fieldset>
            </div>
          ) : null}

          {step === 3 && item !== null ? (
            <div className="op-party">
              <div className="op-stepper" role="group" aria-labelledby={`${uid}-h`}>
                <button type="button" className="op-stepper-btn" aria-label={words.fewer} aria-disabled={party <= 1 ? "true" : undefined} onClick={() => {
                    if (party <= 1) return;
                    setLimitHit(false);
                    setParty((p) => Math.max(1, p - 1));
                  }}>
                  <span aria-hidden="true">&minus;</span>
                </button>
                <span className="op-count">
                  <span className="op-count-n">{party}</span> <span className="op-count-w">{personWord}</span>
                </span>
                <button type="button" className="op-stepper-btn" aria-label={words.more} aria-disabled={party >= limit ? "true" : undefined} onClick={() => {
                    if (party >= limit) {
                      setLimitHit(true);
                      return;
                    }
                    setParty((p) => Math.min(limit, p + 1));
                  }}>
                  <span aria-hidden="true">+</span>
                </button>
              </div>
              <p className="op-formula" aria-live="polite" aria-atomic="true">
                {party} &times; {money(price)} = <strong>{money(subtotal)}</strong>
              </p>
              {limitHit ? (
                <p className="op-err" role="alert">
                  {words.limitReached}
                </p>
              ) : null}
              <p className="op-hint">
                {seatText(left)}. <span {...w("partyHint")}>{words.partyHint}</span>
              </p>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="op-details">
              <div className="op-field" data-invalid={errors.name === undefined ? undefined : ""}>
                <label htmlFor={`${uid}-name`} {...w("nameLabel")}>
                  {words.nameLabel}
                </label>
                <input
                  ref={nameRef}
                  id={`${uid}-name`}
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  aria-invalid={errors.name === undefined ? undefined : true}
                  aria-describedby={errors.name === undefined ? undefined : `${uid}-name-e`}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name !== undefined) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                />
                {errors.name === undefined ? null : (
                  <p className="op-err" role="alert" id={`${uid}-name-e`}>
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="op-field" data-invalid={errors.email === undefined ? undefined : ""}>
                <label htmlFor={`${uid}-email`} {...w("emailLabel")}>
                  {words.emailLabel}
                </label>
                <input
                  ref={emailRef}
                  id={`${uid}-email`}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  aria-invalid={errors.email === undefined ? undefined : true}
                  aria-describedby={`${uid}-email-h${errors.email === undefined ? "" : ` ${uid}-email-e`}`}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email !== undefined) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                />
                <p className="op-hint" id={`${uid}-email-h`}>
                  Demo: this address is never saved or used.
                </p>
                {errors.email === undefined ? null : (
                  <p className="op-err" role="alert" id={`${uid}-email-e`}>
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="op-field">
                <label htmlFor={`${uid}-note`} {...w("noteLabel")}>
                  {words.noteLabel}
                </label>
                <textarea id={`${uid}-note`} rows={3} value={note} aria-describedby={`${uid}-note-h`} onChange={(e) => setNote(e.target.value)} />
                <p className="op-hint" id={`${uid}-note-h`} {...w("noteHelp")}>
                  {words.noteHelp}
                </p>
              </div>
            </div>
          ) : null}

          {step === 5 && item !== null && day !== null && time !== null ? (
            <div className="op-review">
              <dl className="op-review-list">
                {(
                  [
                    ["rowClass", item.name, 1],
                    ["rowDay", longDate(day), 2],
                    ["rowTime", time, 2],
                    ["rowParty", `${party}`, 3],
                    ["rowName", name.trim(), 4],
                    ["rowEmail", email.trim(), 4],
                    ...(note.trim() === "" ? [] : ([["rowNote", note.trim(), 4]] as const)),
                  ] as const
                ).map(([key, value, target]) => (
                  <div key={key}>
                    <dt {...w(key)}>{words[key]}</dt>
                    <dd className="op-review-value">{value}</dd>
                    <dd className="op-change-cell">
                      <button type="button" className="op-change" onClick={() => go(target as Step)} aria-label={`${words.change}: ${words[key]}`}>
                        <span {...w("change")}>{words.change}</span>
                      </button>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="op-code">
                {applied === null ? (
                  <label htmlFor={`${uid}-code`} {...w("codeLabel")}>
                    {words.codeLabel}
                  </label>
                ) : (
                  <span className="op-code-label" id={`${uid}-code-l`} {...w("codeLabel")}>
                    {words.codeLabel}
                  </span>
                )}
                {applied === null ? (
                  <div className="op-code-row">
                    <input
                      ref={codeRef}
                      id={`${uid}-code`}
                      type="text"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      value={codeValue}
                      aria-invalid={codeError === null ? undefined : true}
                      aria-describedby={`${uid}-code-h${codeError === null ? "" : ` ${uid}-code-e`}`}
                      onChange={(e) => {
                        setCodeInput(e.target.value);
                        setCodeError(null);
                      }}
                      onKeyDown={codeKey}
                    />
                    <button type="button" className="op-button op-button-ghost" onClick={applyCode}>
                      <span {...w("codeApply")}>{words.codeApply}</span>
                    </button>
                  </div>
                ) : (
                  <div className="op-code-on" role="group" aria-labelledby={`${uid}-code-l`}>
                    <span className="op-code-chip">
                      <span className="op-code-no">{applied}</span> {words.codeApplied}
                    </span>
                    <button
                      ref={removeRef}
                      type="button"
                      className="op-linkbutton"
                      onClick={() => {
                        codeFocus.current = "input";
                        setApplied(null);
                      }}
                    >
                      {words.codeRemove}
                    </button>
                  </div>
                )}
                <div>
                  {codeError === null ? null : (
                    <p className="op-err" role="alert" id={`${uid}-code-e`}>
                      {codeError}
                    </p>
                  )}
                </div>
                <p className="op-hint" id={`${uid}-code-h`} {...w("codeHelp")}>
                  {words.codeHelp}
                </p>
              </div>

              <dl className="op-totals" aria-live="polite" aria-atomic="true">
                <div>
                  <dt {...w("subtotalLabel")}>{words.subtotalLabel}</dt>
                  <dd>{money(subtotal)}</dd>
                </div>
                {discount > 0 ? (
                  <div>
                    <dt {...w("certificateLabel")}>{words.certificateLabel}</dt>
                    <dd>&minus;{money(discount)}</dd>
                  </div>
                ) : null}
                <div className="op-totals-sum">
                  <dt {...w("totalLabel")}>{words.totalLabel}</dt>
                  <dd>{money(total)}</dd>
                </div>
              </dl>

              <section className="op-pay" aria-labelledby={`${uid}-pay`}>
                <h4 className="op-pay-title" id={`${uid}-pay`} {...w("payHeading")}>
                  {words.payHeading}
                </h4>
                <div className="op-pay-box">
                  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false" className="op-pay-icon">
                    <rect x="4" y="10" width="16" height="11" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                  <p>A secure payment form would sit here on a real site. In this demo there is nothing to fill in and nothing is charged.</p>
                </div>
              </section>
            </div>
          ) : null}
          {stepError !== null && (step === 1 || step === 2) ? (
            <p className="op-err op-step-err" role="alert" id={`${uid}-step-e`}>
              {stepError}
            </p>
          ) : null}
        </div>

        <p className="op-honest">
          <span className="op-honest-tag" aria-hidden="true" />
          Demo booking: the times are made up, nothing is charged and nothing is sent.
        </p>

        <div className={`op-actions${item === null ? "" : " op-actions-info"}`}>
          {item === null ? null : (
            <>
              <p className="op-bar-line">{barLine}</p>
              <p className="op-bar-total">
                {step >= 3 ? (
                  <>
                    <span>{words.totalLabel}</span> <strong>{money(total)}</strong>
                  </>
                ) : (
                  <>
                    <strong>{money(price)}</strong> <span>{words.perPerson}</span>
                  </>
                )}
              </p>
            </>
          )}
          <div className="op-actions-btns">
            {step > 1 ? (
              <button type="button" className="op-button op-button-ghost op-back demo-press" onClick={() => go((step - 1) as Step)}>
                <span {...w("back")}>{words.back}</span>
              </button>
            ) : null}
            {nextLabel === null ? null : (
              <button type="submit" className="op-button demo-press" aria-describedby={stepError === null ? undefined : `${uid}-step-e`} {...w(nextLabel)}>
                {words[nextLabel]}
              </button>
            )}
          </div>
        </div>
      </div>

      <aside className="op-bk-aside" aria-label={words.summaryTitle}>
        <p className="op-aside-title" {...w("summaryTitle")}>
          {words.summaryTitle}
        </p>
        <dl className="op-sum">
          <div>
            <dt {...w("rowClass")}>{words.rowClass}</dt>
            <dd>{item === null ? <span className="op-soft">{words.notChosen}</span> : item.name}</dd>
          </div>
          <div>
            <dt {...w("rowDay")}>{words.rowDay}</dt>
            <dd>{day === null ? <span className="op-soft">{words.notChosen}</span> : longDate(day)}</dd>
          </div>
          <div>
            <dt {...w("rowTime")}>{words.rowTime}</dt>
            <dd>{time === null ? <span className="op-soft">{words.notChosen}</span> : time}</dd>
          </div>
          <div>
            <dt {...w("rowParty")}>{words.rowParty}</dt>
            <dd>{step >= 3 ? party : <span className="op-soft">{words.notChosen}</span>}</dd>
          </div>
        </dl>
        <div className="op-sum-total">
          {discount > 0 ? (
            <p className="op-sum-line">
              <span>{words.certificateLabel}</span> <span>&minus;{money(discount)}</span>
            </p>
          ) : null}
          <p className="op-sum-big">
            <span {...w("totalLabel")}>{words.totalLabel}</span> <strong>{item === null || step < 3 ? "–" : money(total)}</strong>
          </p>
        </div>
      </aside>
    </form>
  );
}
