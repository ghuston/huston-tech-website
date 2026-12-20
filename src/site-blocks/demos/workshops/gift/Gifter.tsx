"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { field } from "@/edit-mode/markers";
import type { ContentOf } from "@/blocks/schema";
import { giftFields } from "./fields";
import { dayFromIso, isoFromToday, longDate, looksLikeEmail, makeGiftCode, money } from "../logic";
import { useToday } from "../useToday";
import { addCertificate, suggest } from "../store";

type Content = ContentOf<typeof giftFields>;
type Stage = 1 | 2 | 3;
type Delivery = "print" | "email";
type Made = { code: string; amount: number; to: string; from: string; message: string; delivery: Delivery; sendOn: string };
type Errors = { amount?: string; to?: string; from?: string; date?: string; recipient?: string };

const MESSAGE_MAX = 140;
const OTHER_MIN = 25;
const OTHER_MAX = 300;

/**
 * The gift certificate flow (docs/demos.md): an amount, to, from and a message, print or email on a date, a live preview of the
 * printed certificate, a review and a confirmation with a demo code. The code goes into the shared store so the booking's review
 * step accepts it in this tab. No `action`, no fetch, no storage; the recipient's address is never used.
 */
export function Gifter({ content }: { content: Content }) {
  const { words, amounts } = content;
  const uid = useId();
  const stamp = useToday();

  const [stage, setStage] = useState<Stage>(1);
  const [choice, setChoice] = useState<number | "other" | null>(1);
  const [other, setOther] = useState("");
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("");
  const [delivery, setDelivery] = useState<Delivery>("print");
  const [sendOn, setSendOn] = useState("");
  const [recipient, setRecipient] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [made, setMade] = useState<Made | null>(null);
  const [slide, setSlide] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef(false);
  const otherRef = useRef<HTMLInputElement>(null);
  const toRef = useRef<HTMLInputElement>(null);
  const fromRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const recipientRef = useRef<HTMLInputElement>(null);

  const otherAmount = /^\d{1,3}$/.test(other.trim()) ? Number(other.trim()) : null;
  const amount = choice === null ? null : choice === "other" ? otherAmount : (amounts[choice]?.amount ?? null);
  const remaining = MESSAGE_MAX - message.length;

  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    headingRef.current?.focus();
  }, [stage]);

  function go(next: Stage) {
    focusNext.current = true;
    setSlide(true);
    setStage(next);
  }

  function check(): boolean {
    const next: Errors = {};
    if (amount === null || (choice === "other" && (amount < OTHER_MIN || amount > OTHER_MAX))) next.amount = words.amountError;
    if (to.trim() === "") next.to = words.toError;
    if (from.trim() === "") next.from = words.fromError;
    if (delivery === "email") {
      const last = stamp === null ? null : isoFromToday(stamp, 365);
      const first = stamp === null ? null : isoFromToday(stamp, 1);
      if (sendOn === "" || (first !== null && sendOn < first) || (last !== null && sendOn > last)) next.date = words.dateError;
      if (!looksLikeEmail(recipient)) next.recipient = words.recipientError;
    }
    setErrors(next);
    if (next.amount !== undefined) otherRef.current?.focus();
    else if (next.to !== undefined) toRef.current?.focus();
    else if (next.from !== undefined) fromRef.current?.focus();
    else if (next.date !== undefined) dateRef.current?.focus();
    else if (next.recipient !== undefined) recipientRef.current?.focus();
    return Object.keys(next).length === 0;
  }

  function confirm() {
    if (amount === null) return;
    const code = makeGiftCode(Math.random);
    addCertificate(code, amount);
    setMade({ code, amount, to: to.trim(), from: from.trim(), message: message.trim(), delivery, sendOn });
    go(3);
  }

  function restart() {
    setChoice(1);
    setOther("");
    setTo("");
    setFrom("");
    setMessage("");
    setDelivery("print");
    setSendOn("");
    setRecipient("");
    setErrors({});
    setMade(null);
    go(1);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (stage === 1 && check()) go(2);
    else if (stage === 2) confirm();
  }

  // Only words Edit mode can change in place carry a mark; the rest only show after a step (tn in fields.ts).
  const w = (key: keyof Content["words"]) => ("editInPlace" in giftFields.words.fields[key] ? {} : field(`/words/${key}`));
  const clear = (key: keyof Errors) => setErrors((prev) => (prev[key] === undefined ? prev : { ...prev, [key]: undefined }));
  const firstDay = stamp === null ? undefined : isoFromToday(stamp, 1);
  const lastDay = stamp === null ? undefined : isoFromToday(stamp, 365);

  // The certificate itself: the preview while it is being made, the finished one once it has a code.
  const certificate = (view: { amount: number | null; to: string; from: string; message: string; code: string | null; settled?: boolean }) => (
    <div className={`op-cert${view.settled === true ? " op-cert-settled" : ""}`}>
      <div className="op-cert-layer" aria-hidden="true" />
      <div className="op-cert-face">
        <p className="op-cert-title" {...w("certTitle")}>
          {words.certTitle}
        </p>
        <p className="op-cert-amount">{view.amount === null ? <span className="op-cert-blank">$&ndash;&ndash;</span> : money(view.amount)}</p>
        <p className="op-cert-good" {...w("certGood")}>
          {words.certGood}
        </p>
        <dl className="op-cert-who">
          <div>
            <dt {...w("certTo")}>{words.certTo}</dt>
            <dd className={view.to === "" ? "op-cert-blank" : undefined}>{view.to === "" ? <span {...w("certToEmpty")}>{words.certToEmpty}</span> : view.to}</dd>
          </div>
          <div>
            <dt {...w("certFrom")}>{words.certFrom}</dt>
            <dd className={view.from === "" ? "op-cert-blank" : undefined}>{view.from === "" ? <span {...w("certFromEmpty")}>{words.certFromEmpty}</span> : view.from}</dd>
          </div>
        </dl>
        {view.message === "" ? null : <p className="op-cert-note">{view.message}</p>}
        <p className="op-cert-code">
          <span {...w("certCode")}>{words.certCode}</span>{" "}
          {view.code === null ? (
            <span className="op-cert-blank" {...w("certCodePending")}>
              {words.certCodePending}
            </span>
          ) : (
            <strong>{view.code}</strong>
          )}
        </p>
      </div>
    </div>
  );

  if (stage === 3 && made !== null) {
    return (
      <div className="op-gift op-gift-done">
        <div className={`op-done${slide ? " op-step-slide" : ""}`}>
          <h3 ref={headingRef} tabIndex={-1} className="op-step-title op-done-title">
            {words.doneHeading}
          </h3>
          <p className="op-p">{words.doneLead}</p>
          <div className="op-cert-stage">{certificate({ amount: made.amount, to: made.to, from: made.from, message: made.message, code: made.code, settled: true })}</div>
          <p className="op-p op-soft">
            {made.delivery === "email" && made.sendOn !== "" ? `${words.deliveryEmailSummary} ${longDate(dayFromIso(made.sendOn))}. ` : ""}
            {words.printNote}
          </p>
          <p className="op-honest">This was a demo. Nothing was charged and no email was sent.</p>
          <p className="op-action-row">
            <a className="op-button demo-press" href="#book-a-class" onClick={() => suggest(made.code)}>
              {words.useIt}
            </a>
            <button type="button" className="op-button op-button-ghost demo-press" onClick={restart}>
              {words.another}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className="op-gift" onSubmit={onSubmit} noValidate>
      <div key={stage} className={`op-gift-main${slide ? " op-step-slide" : ""}`}>
        <h3 ref={headingRef} tabIndex={-1} className="op-step-title" {...w(stage === 1 ? "headMake" : "headReview")}>
          {stage === 1 ? words.headMake : words.headReview}
        </h3>

        {stage === 1 ? (
          <div className="op-gift-fields">
            <fieldset className="op-fieldset" aria-describedby={errors.amount === undefined ? undefined : `${uid}-amount-e`}>
              <legend className="op-label" {...w("amountLegend")}>
                {words.amountLegend}
              </legend>
              <div className="op-chips">
                {amounts.map((a, index) => (
                  <label key={index} className="op-chip" data-on={choice === index ? "" : undefined}>
                    <input
                      type="radio"
                      name={`${uid}-amount`}
                      checked={choice === index}
                      onChange={() => {
                        setChoice(index);
                        clear("amount");
                      }}
                    />
                    <span>
                      <span className="op-cur">$</span>
                      <span>{a.amount}</span>
                    </span>
                  </label>
                ))}
                <label className="op-chip" data-on={choice === "other" ? "" : undefined}>
                  <input
                    type="radio"
                    name={`${uid}-amount`}
                    checked={choice === "other"}
                    onChange={() => {
                      setChoice("other");
                      clear("amount");
                    }}
                  />
                  <span {...w("otherLabel")}>{words.otherLabel}</span>
                </label>
              </div>
              {choice === "other" ? (
                <div className="op-field op-other" data-invalid={errors.amount === undefined ? undefined : ""}>
                  <label htmlFor={`${uid}-other`} {...w("otherInputLabel")}>
                    {words.otherInputLabel}
                  </label>
                  <input
                    ref={otherRef}
                    id={`${uid}-other`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={other}
                    aria-invalid={errors.amount === undefined ? undefined : true}
                    aria-describedby={`${uid}-other-h${errors.amount === undefined ? "" : ` ${uid}-amount-e`}`}
                    onChange={(e) => {
                      setOther(e.target.value.replace(/[^\d]/g, "").slice(0, 3));
                      clear("amount");
                    }}
                  />
                  <p className="op-hint" id={`${uid}-other-h`} {...w("otherHelp")}>
                    {words.otherHelp}
                  </p>
                </div>
              ) : null}
              {errors.amount === undefined ? null : (
                <p className="op-err" role="alert" id={`${uid}-amount-e`}>
                  {errors.amount}
                </p>
              )}
            </fieldset>

            <div className="op-field" data-invalid={errors.to === undefined ? undefined : ""}>
              <label htmlFor={`${uid}-to`} {...w("toLabel")}>
                {words.toLabel}
              </label>
              <input
                ref={toRef}
                id={`${uid}-to`}
                type="text"
                autoComplete="off"
                maxLength={40}
                value={to}
                aria-invalid={errors.to === undefined ? undefined : true}
                aria-describedby={errors.to === undefined ? undefined : `${uid}-to-e`}
                onChange={(e) => {
                  setTo(e.target.value);
                  clear("to");
                }}
              />
              {errors.to === undefined ? null : (
                <p className="op-err" role="alert" id={`${uid}-to-e`}>
                  {errors.to}
                </p>
              )}
            </div>

            <div className="op-field" data-invalid={errors.from === undefined ? undefined : ""}>
              <label htmlFor={`${uid}-from`} {...w("fromLabel")}>
                {words.fromLabel}
              </label>
              <input
                ref={fromRef}
                id={`${uid}-from`}
                type="text"
                autoComplete="name"
                maxLength={40}
                value={from}
                aria-invalid={errors.from === undefined ? undefined : true}
                aria-describedby={errors.from === undefined ? undefined : `${uid}-from-e`}
                onChange={(e) => {
                  setFrom(e.target.value);
                  clear("from");
                }}
              />
              {errors.from === undefined ? null : (
                <p className="op-err" role="alert" id={`${uid}-from-e`}>
                  {errors.from}
                </p>
              )}
            </div>

            <div className="op-field">
              <label htmlFor={`${uid}-msg`} {...w("messageLabel")}>
                {words.messageLabel}
              </label>
              <textarea id={`${uid}-msg`} rows={3} maxLength={MESSAGE_MAX} value={message} aria-describedby={`${uid}-msg-h`} onChange={(e) => setMessage(e.target.value)} />
              <p className="op-hint op-hint-row" id={`${uid}-msg-h`}>
                <span {...w("messageHelp")}>{words.messageHelp}</span>
                <span className="op-count-left" data-low={remaining <= 20 ? "" : undefined} aria-hidden="true">
                  {remaining} {words.countLeft}
                </span>
              </p>
              <span className="op-vh" aria-live="polite">
                {[20, 10, 5, 0].includes(remaining) ? `${remaining} ${words.countLeft}` : ""}
              </span>
            </div>

            <fieldset className="op-fieldset">
              <legend className="op-label" {...w("deliveryLegend")}>
                {words.deliveryLegend}
              </legend>
              <div className="op-chips">
                {(
                  [
                    ["print", "deliveryPrint"],
                    ["email", "deliveryEmail"],
                  ] as const
                ).map(([value, key]) => (
                  <label key={value} className="op-chip" data-on={delivery === value ? "" : undefined}>
                    <input type="radio" name={`${uid}-delivery`} checked={delivery === value} onChange={() => setDelivery(value)} />
                    <span {...w(key)}>{words[key]}</span>
                  </label>
                ))}
              </div>
              {delivery === "email" ? (
                <div className="op-gift-email">
                  <div className="op-field" data-invalid={errors.date === undefined ? undefined : ""}>
                    <label htmlFor={`${uid}-date`} {...w("dateLabel")}>
                      {words.dateLabel}
                    </label>
                    <input
                      ref={dateRef}
                      id={`${uid}-date`}
                      type="date"
                      min={firstDay}
                      max={lastDay}
                      value={sendOn}
                      aria-invalid={errors.date === undefined ? undefined : true}
                      aria-describedby={errors.date === undefined ? undefined : `${uid}-date-e`}
                      onChange={(e) => {
                        setSendOn(e.target.value);
                        clear("date");
                      }}
                    />
                    {errors.date === undefined ? null : (
                      <p className="op-err" role="alert" id={`${uid}-date-e`}>
                        {errors.date}
                      </p>
                    )}
                  </div>
                  <div className="op-field" data-invalid={errors.recipient === undefined ? undefined : ""}>
                    <label htmlFor={`${uid}-rcpt`} {...w("recipientLabel")}>
                      {words.recipientLabel}
                    </label>
                    <input
                      ref={recipientRef}
                      id={`${uid}-rcpt`}
                      type="email"
                      inputMode="email"
                      autoComplete="off"
                      value={recipient}
                      aria-invalid={errors.recipient === undefined ? undefined : true}
                      aria-describedby={`${uid}-rcpt-h${errors.recipient === undefined ? "" : ` ${uid}-rcpt-e`}`}
                      onChange={(e) => {
                        setRecipient(e.target.value);
                        clear("recipient");
                      }}
                    />
                    <p className="op-hint" id={`${uid}-rcpt-h`}>
                      Demo: this address is never used or saved.
                    </p>
                    {errors.recipient === undefined ? null : (
                      <p className="op-err" role="alert" id={`${uid}-rcpt-e`}>
                        {errors.recipient}
                      </p>
                    )}
                  </div>
                </div>
              ) : null}
            </fieldset>
          </div>
        ) : (
          <div className="op-review">
            <dl className="op-review-list">
              {(
                [
                  ["rowAmount", amount === null ? "" : money(amount)],
                  ["rowTo", to.trim()],
                  ["rowFrom", from.trim()],
                  ...(message.trim() === "" ? [] : ([["rowMessage", message.trim()]] as const)),
                  ["rowDelivery", delivery === "email" && sendOn !== "" ? `${words.deliveryEmailSummary} ${longDate(dayFromIso(sendOn))}` : words.deliveryPrintSummary],
                ] as const
              ).map(([key, value]) => (
                <div key={key}>
                  <dt {...w(key)}>{words[key]}</dt>
                  <dd className="op-review-value">{value}</dd>
                  <dd className="op-change-cell">
                    <button type="button" className="op-change" onClick={() => go(1)} aria-label={`${words.change}: ${words[key]}`}>
                      <span {...w("change")}>{words.change}</span>
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
            <dl className="op-totals">
              <div className="op-totals-sum">
                <dt {...w("totalLabel")}>{words.totalLabel}</dt>
                <dd>{amount === null ? "" : money(amount)}</dd>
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
        )}

        <p className="op-honest">
          <span className="op-honest-tag" aria-hidden="true" />
          Demo gift certificate: nothing is charged and nothing is sent.
        </p>
      </div>

      <div className="op-gift-preview">
        <p className="op-aside-title" {...w("previewHeading")}>
          {words.previewHeading}
        </p>
        {certificate({ amount, to: to.trim(), from: from.trim(), message: message.trim(), code: null })}
      </div>

      <div className="op-gift-actions">
        {stage === 2 ? (
          <button type="button" className="op-button op-button-ghost op-back demo-press" onClick={() => go(1)}>
            <span {...w("back")}>{words.back}</span>
          </button>
        ) : null}
        <button type="submit" className="op-button demo-press" {...w(stage === 1 ? "toReview" : "confirmButton")}>
          {stage === 1 ? words.toReview : words.confirmButton}
        </button>
      </div>
    </form>
  );
}
