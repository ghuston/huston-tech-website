"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ContentOf } from "@/blocks/schema";
import { field } from "@/edit-mode/markers";
import { addDays, formatClock, fromIso, isoDate, longDay, MONTHS_SHORT, readWeek, slotsFor, watchHours, WEEKDAYS_SHORT } from "../shared/hours";
import { priceCents } from "../shared/price";
import type { Span, Week } from "../shared/hours";
import type { bakeryOrderDefinition } from "./definition";

type Content = ContentOf<typeof bakeryOrderDefinition.fields>;
type Kind = "preorder" | "catering";
type Values = {
  quantities: number[];
  day: string;
  time: string;
  name: string;
  phone: string;
  note: string;
  count: string;
  date: string;
  cateringTime: string;
  kinds: boolean[];
  details: string;
  email: string;
};
type Errors = Partial<Record<"items" | "day" | "time" | "name" | "phone" | "email" | "count" | "date" | "kinds", string>>;
type Row = { label: string; lines: string[] };
type Done = { kind: Kind; rows: Row[] };

/** The hours to use when the page shows no hours: 7 am to 2 pm. */
const FALLBACK: Span = { open: 420, close: 840 };
const LEAD_DAYS = 3;
const DEFAULT_PICK_UP_DAYS = 7;

const noop = () => () => undefined;

function money(amount: number): string {
  return `$${(amount / 100).toFixed(2)}`;
}
/** The prices as the order section shows them now, one to a line. */
function readPrices(): string {
  return [...document.querySelectorAll("[data-item-price]")].map((node) => node.textContent ?? "").join("\n");
}
function watchPrices(onChange: () => void): () => void {
  const section = document.getElementById("order");
  if (section === null) return () => undefined;
  const observer = new MutationObserver(onChange);
  observer.observe(section, { childList: true, subtree: true, characterData: true });
  return () => observer.disconnect();
}
function digits(text: string): number {
  return text.replace(/\D/g, "").length;
}

function initial(content: Content): Values {
  return {
    quantities: content.items.map(() => 0),
    day: "",
    time: "",
    name: "",
    phone: "",
    note: "",
    count: "",
    date: "",
    cateringTime: "",
    kinds: content.kinds.map(() => false),
    details: "",
    email: "",
  };
}

/**
 * The order-ahead form (docs/demos.md). It has no `action`, no fetch and no storage: nothing is sent. The week's hours come from
 * the hours on the page (the closed day, and the pickup times for each day); the visitor's clock, read once the page is
 * in the browser, decides the next seven pickup days and the earliest catering date. The browser's own error bubbles are
 * switched off (noValidate); each control shows its own message tied to it with aria-describedby and the first one gets focus.
 */
export function OrderForm({ content }: { content: Content }) {
  const uid = useId();
  const [kind, setKind] = useState<Kind>("preorder");
  const [values, setValues] = useState<Values>(() => initial(content));
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<Done | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const restart = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  // "2026-12-14|10": the visitor's date and hour, empty on the server, so nothing that depends on the clock is rendered there.
  const nowKey = useSyncExternalStore(
    noop,
    () => {
      const now = new Date();
      return `${isoDate(now)}|${now.getHours()}`;
    },
    () => "",
  );
  const ready = nowKey !== "";
  const [todayIso = "", hourText = "0"] = nowKey.split("|");
  const today = ready ? fromIso(todayIso) : null;
  // The hours and the prices are read from the page, so what the owner changes in the editor is what the form uses.
  const weekKey = useSyncExternalStore(
    watchHours,
    () => JSON.stringify(readWeek()),
    () => "null",
  );
  const week = useMemo(() => JSON.parse(weekKey) as Week | null, [weekKey]);
  const priceKey = useSyncExternalStore(watchPrices, readPrices, () => "");
  const shown = priceKey === "" ? [] : priceKey.split("\n");
  const centsOf = (index: number) => priceCents(shown[index] ?? content.items[index]?.price ?? "");

  const spanOn = (date: Date | null): Span | null => {
    if (date === null) return null;
    return week === null ? FALLBACK : (week[date.getDay()] ?? null);
  };

  const days = useMemo(() => {
    if (today === null) return [];
    return Array.from({ length: DEFAULT_PICK_UP_DAYS }, (_, i) => {
      const date = addDays(today, i + 1);
      const closed = week !== null && (week[date.getDay()] ?? null) === null;
      const late = i === 0 && Number(hourText) >= content.cutoffHour;
      return { iso: isoDate(date), date, closed, late };
    });
  }, [today, week, hourText, content.cutoffHour]);

  const minDate = today === null ? "" : isoDate(addDays(today, LEAD_DAYS));
  const pickupSlots = slotsFor(spanOn(fromIso(values.day)));
  const cateringDate = fromIso(values.date);
  const cateringSlots = slotsFor(spanOn(cateringDate));
  const total = content.items.reduce((sum, _item, index) => sum + centsOf(index) * (values.quantities[index] ?? 0), 0);

  useEffect(() => {
    if (done !== null) doneRef.current?.focus();
    else if (restart.current) {
      restart.current = false;
      formRef.current?.querySelector<HTMLElement>("input")?.focus();
    }
  }, [done]);

  const change = <K extends keyof Values>(key: K, value: Values[K], clears: keyof Errors | null = null) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    if (clears !== null) setErrors((previous) => ({ ...previous, [clears]: undefined }));
  };

  const setQuantity = (index: number, next: number) => {
    const clamped = Math.max(0, Math.min(99, Number.isFinite(next) ? Math.round(next) : 0));
    setValues((previous) => ({ ...previous, quantities: previous.quantities.map((q, i) => (i === index ? clamped : q)) }));
    setErrors((previous) => ({ ...previous, items: undefined }));
  };

  const pickDay = (iso: string) => {
    const slots = slotsFor(spanOn(fromIso(iso)));
    setValues((previous) => ({ ...previous, day: iso, time: slots.some((s) => s.value === previous.time) ? previous.time : "" }));
    setErrors((previous) => ({ ...previous, day: undefined }));
  };

  const pickDate = (iso: string) => {
    const date = fromIso(iso);
    const slots = slotsFor(spanOn(date));
    setValues((previous) => ({ ...previous, date: iso, cateringTime: slots.some((s) => s.value === previous.cateringTime) ? previous.cateringTime : "" }));
    if (date === null || iso < minDate) setErrors((previous) => ({ ...previous, date: iso === "" ? undefined : content.errors.date }));
    else setErrors((previous) => ({ ...previous, date: spanOn(date) === null ? content.errors.closed : undefined }));
  };

  const focusFirst = (found: Errors) => {
    const order: (keyof Errors)[] = ["items", "day", "count", "date", "time", "kinds", "name", "email", "phone"];
    const key = order.find((k) => found[k] !== undefined);
    if (key === undefined) return;
    const target = document.getElementById(`${uid}-${key}`);
    if (target === null) return;
    const control = target.matches("input, select, textarea, button") ? target : target.querySelector<HTMLElement>("input:not(:disabled)");
    if (control === null) return;
    control.focus({ preventScroll: true });
    (control.closest(".nr-field, .nr-fieldset") ?? control).scrollIntoView({ block: "start", behavior: "auto" });
  };

  const submit = () => {
    const found: Errors = {};
    if (!ready) return;
    if (values.name.trim() === "") found.name = content.errors.name;
    if (digits(values.phone) < 10) found.phone = content.errors.phone;
    if (kind === "preorder") {
      if (total === 0) found.items = content.errors.items;
      if (values.day === "") found.day = content.errors.day;
      if (values.time === "") found.time = content.errors.time;
    } else {
      const count = Number(values.count);
      if (!Number.isInteger(count) || count < 10 || count > 200) found.count = content.errors.count;
      if (cateringDate === null || values.date < minDate) found.date = content.errors.date;
      else if (spanOn(cateringDate) === null) found.date = content.errors.closed;
      if (values.cateringTime === "") found.time = content.errors.time;
      if (!values.kinds.some(Boolean)) found.kinds = content.errors.kinds;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) found.email = content.errors.email;
    }
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirst(found);
      return;
    }
    const rows: Row[] = [];
    if (kind === "preorder") {
      const lines = content.items.flatMap((item, index) => {
        const quantity = values.quantities[index] ?? 0;
        return quantity > 0 ? [`${item.name}: ${quantity}, ${money(centsOf(index) * quantity)}`] : [];
      });
      const pickupDate = fromIso(values.day);
      rows.push({ label: content.itemsLegend, lines });
      rows.push({ label: content.totalLabel, lines: [money(total)] });
      rows.push({ label: content.dayLegend, lines: [pickupDate === null ? values.day : `${longDay(pickupDate)}, ${formatClock(Number(values.time))}`] });
      rows.push({ label: content.nameLabel, lines: [values.name.trim()] });
      rows.push({ label: content.phoneLabel, lines: [values.phone.trim()] });
      if (values.note.trim() !== "") rows.push({ label: content.noteLabel.replace(/\s*\(.*\)\s*$/, ""), lines: [values.note.trim()] });
    } else {
      rows.push({ label: content.countLabel, lines: [String(Number(values.count))] });
      rows.push({ label: content.dateLabel, lines: [cateringDate === null ? values.date : `${longDay(cateringDate)}, ${formatClock(Number(values.cateringTime))}`] });
      rows.push({ label: content.kindsLegend, lines: content.kinds.flatMap((item, index) => (values.kinds[index] ? [item.text] : [])) });
      if (values.details.trim() !== "") rows.push({ label: content.detailsLabel.replace(/\s*\(.*\)\s*$/, ""), lines: [values.details.trim()] });
      rows.push({ label: content.nameLabel, lines: [values.name.trim()] });
      rows.push({ label: content.emailLabel, lines: [values.email.trim()] });
      rows.push({ label: content.phoneLabel, lines: [values.phone.trim()] });
    }
    setDone({ kind, rows });
  };

  const describe = (key: keyof Errors, help?: boolean) => {
    const ids = [help === true ? `${uid}-${key}-help` : null, errors[key] === undefined ? null : `${uid}-${key}-err`].filter((id): id is string => id !== null);
    return ids.length === 0 ? undefined : ids.join(" ");
  };
  const groupProps = (key: keyof Errors, help?: boolean) => ({ "aria-invalid": invalid(key), "aria-describedby": describe(key, help) });
  const invalid = (key: keyof Errors) => (errors[key] === undefined ? undefined : true);
  const error = (key: keyof Errors) =>
    errors[key] === undefined ? null : (
      <p className="nr-err" id={`${uid}-${key}-err`} role="alert">
        {errors[key]}
      </p>
    );

  if (done !== null) {
    const title = done.kind === "preorder" ? content.preorderDoneTitle : content.cateringDoneTitle;
    return (
      <div className="nr-done">
        <h3 className="nr-done-title" tabIndex={-1} ref={doneRef}>
          {title}
        </h3>
        <div className="nr-receipt">
          <p className="nr-receipt-heading">{content.summaryHeading}</p>
          <dl className="nr-summary">
            {done.rows.map((row, index) => (
              <div key={index} className="nr-summary-row">
                <dt>{row.label}</dt>
                <dd>
                  {row.lines.map((line, lineIndex) => (
                    <span key={lineIndex}>{line}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="nr-done-note">Demo form. Nothing was sent.</p>
        <button
          type="button"
          className="nr-linkbutton"
          onClick={() => {
            restart.current = true;
            setValues(initial(content));
            setErrors({});
            setKind("preorder");
            setDone(null);
          }}
        >
          {content.newOrder}
        </button>
      </div>
    );
  }

  const textInput = (key: "name" | "phone" | "email", label: string, labelPointer: string | null, extra: { type: "text" | "tel" | "email"; autoComplete: string; inputMode?: "tel" | "email" | "text" }) => (
    <div className="nr-field">
      <label htmlFor={`${uid}-${key}`} {...(labelPointer === null ? {} : field(labelPointer))}>
        {label}
      </label>
      <input
        id={`${uid}-${key}`}
        className="nr-input"
        type={extra.type}
        autoComplete={extra.autoComplete}
        inputMode={extra.inputMode}
        value={values[key]}
        aria-invalid={invalid(key)}
        aria-describedby={describe(key)}
        onChange={(event) => change(key, event.target.value, key)}
      />
      {error(key)}
    </div>
  );

  return (
    <form
      className="nr-form"
      ref={formRef}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <fieldset className="nr-fieldset">
        <legend className="nr-legend" {...field("/typeLegend")}>
          {content.typeLegend}
        </legend>
        <div className="nr-types">
          {(
            [
              ["preorder", content.preorderName, content.preorderHint, "/preorderName", "/preorderHint"],
              ["catering", content.cateringName, content.cateringHint, "/cateringName", "/cateringHint"],
            ] as const
          ).map(([value, name, hint, namePointer, hintPointer]) => (
            <label key={value} className="nr-type">
              <input
                type="radio"
                name={`${uid}-kind`}
                value={value}
                checked={kind === value}
                onChange={() => {
                  setKind(value);
                  setErrors({});
                }}
              />
              <span className="nr-type-body">
                <span className="nr-type-name" {...field(namePointer)}>
                  {name}
                </span>
                <span className="nr-type-hint" {...field(hintPointer)}>
                  {hint}
                </span>
              </span>
              <span className="nr-type-check" aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>

      {kind === "preorder" ? (
        <>
          <fieldset className="nr-fieldset" id={`${uid}-items`}>
            <legend className="nr-legend" {...field("/itemsLegend")}>
              {content.itemsLegend}
            </legend>
            <ul className="nr-lines">
              {content.items.map((item, index) => {
                const quantity = values.quantities[index] ?? 0;
                const nameId = `${uid}-item-${index}`;
                return (
                  <li key={index} className="nr-line" data-picked={quantity > 0 ? "" : undefined}>
                    <span className="nr-line-info">
                      <span className="nr-line-name" id={nameId} {...field(`/items/${index}/name`)}>
                        {item.name}
                      </span>
                      <span className="nr-line-price" data-item-price="" {...field(`/items/${index}/price`)}>
                        {item.price}
                      </span>
                    </span>
                    <span className="nr-stepper" role="group" aria-labelledby={nameId}>
                      <button type="button" className="nr-step nr-step-minus" aria-label={content.stepperFewer.replace("{item}", item.name)} aria-disabled={quantity === 0 ? true : undefined} onClick={() => quantity > 0 && setQuantity(index, quantity - 1)} />
                      <input
                        className="nr-qty"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={99}
                        value={quantity}
                        aria-labelledby={nameId}
                        {...groupProps("items")}
                        onChange={(event) => setQuantity(index, Number(event.target.value))}
                      />
                      <button type="button" className="nr-step nr-step-plus" aria-label={content.stepperMore.replace("{item}", item.name)} aria-disabled={quantity >= 99 ? true : undefined} onClick={() => quantity < 99 && setQuantity(index, quantity + 1)} />
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="nr-total" aria-live="polite" aria-atomic="true">
              <span {...field("/totalLabel")}>{content.totalLabel}</span> <strong>{money(total)}</strong>
            </p>
            {error("items")}
          </fieldset>

          <fieldset className="nr-fieldset" id={`${uid}-day`}>
            <legend className="nr-legend" {...field("/dayLegend")}>
              {content.dayLegend}
            </legend>
            <p className="nr-help" id={`${uid}-day-help`} {...field("/dayHint")}>
              {content.dayHint}
            </p>
            {ready ? (
              <div className="nr-days">
                {days.map((day) => {
                  const blocked = day.closed || day.late;
                  return (
                    <label key={day.iso} className="nr-day" data-blocked={blocked ? "" : undefined}>
                      <input type="radio" name={`${uid}-day`} value={day.iso} checked={values.day === day.iso} disabled={blocked} {...groupProps("day", true)} onChange={() => pickDay(day.iso)} />
                      <span className="nr-day-w">{WEEKDAYS_SHORT[day.date.getDay()]}</span>
                      <span className="nr-day-d">
                        {MONTHS_SHORT[day.date.getMonth()]} {day.date.getDate()}
                      </span>
                      {blocked ? <span className="nr-day-tag">{day.closed ? content.closedTag : content.lateTag}</span> : null}
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="nr-days nr-days-wait" aria-hidden="true">
                {Array.from({ length: DEFAULT_PICK_UP_DAYS }, (_, i) => (
                  <span key={i} className="nr-day" />
                ))}
              </div>
            )}
            {error("day")}
          </fieldset>

          <div className="nr-field">
            <label htmlFor={`${uid}-time`} {...field("/timeLabel")}>
              {content.timeLabel}
            </label>
            <select id={`${uid}-time`} className="nr-input nr-select" value={values.time} disabled={pickupSlots.length === 0} aria-invalid={invalid("time")} aria-describedby={describe("time")} onChange={(event) => change("time", event.target.value, "time")}>
              <option value="">{pickupSlots.length === 0 ? content.timeWait : content.timeChoose}</option>
              {pickupSlots.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
            {error("time")}
          </div>

          {textInput("name", content.nameLabel, "/nameLabel", { type: "text", autoComplete: "name" })}
          {textInput("phone", content.phoneLabel, "/phoneLabel", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
          <div className="nr-field">
            <label htmlFor={`${uid}-note`} {...field("/noteLabel")}>
              {content.noteLabel}
            </label>
            <textarea id={`${uid}-note`} className="nr-input nr-textarea" rows={3} value={values.note} onChange={(event) => change("note", event.target.value)} />
          </div>
          <button type="submit" className="nr-button nr-submit demo-press" disabled={!ready} {...field("/submitPreorder")}>
            {content.submitPreorder}
          </button>
        </>
      ) : (
        <>
          <div className="nr-pair">
            <div className="nr-field">
              <label htmlFor={`${uid}-count`}>
                {content.countLabel}
              </label>
              <p className="nr-help" id={`${uid}-count-help`}>
                {content.countHelp}
              </p>
              <input
                id={`${uid}-count`}
                className="nr-input"
                type="number"
                inputMode="numeric"
                min={10}
                max={200}
                value={values.count}
                aria-invalid={invalid("count")}
                aria-describedby={describe("count", true)}
                onChange={(event) => change("count", event.target.value, "count")}
              />
              {error("count")}
            </div>
            <div className="nr-field">
              <label htmlFor={`${uid}-date`}>
                {content.dateLabel}
              </label>
              <p className="nr-help" id={`${uid}-date-help`}>
                {content.dateHelp}
              </p>
              <input id={`${uid}-date`} className="nr-input nr-date" type="date" min={minDate === "" ? undefined : minDate} value={values.date} aria-invalid={invalid("date")} aria-describedby={describe("date", true)} onChange={(event) => pickDate(event.target.value)} />
              {error("date")}
            </div>
          </div>
          <div className="nr-field">
            <label htmlFor={`${uid}-time`}>
              {content.cateringTimeLabel}
            </label>
            <select id={`${uid}-time`} className="nr-input nr-select" value={values.cateringTime} disabled={cateringSlots.length === 0} aria-invalid={invalid("time")} aria-describedby={describe("time")} onChange={(event) => change("cateringTime", event.target.value, "time")}>
              <option value="">{cateringSlots.length === 0 ? content.timeWait : content.timeChoose}</option>
              {cateringSlots.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
            {error("time")}
          </div>
          <fieldset className="nr-fieldset" id={`${uid}-kinds`}>
            <legend className="nr-legend">
              {content.kindsLegend}
            </legend>
            <div className="nr-kinds">
              {content.kinds.map((item, index) => (
                <label key={index} className="nr-kind">
                  <input
                    type="checkbox"
                    checked={values.kinds[index] ?? false}
                    {...groupProps("kinds")}
                    onChange={(event) => change("kinds", values.kinds.map((on, i) => (i === index ? event.target.checked : on)), "kinds")}
                  />
                  <span className="nr-kind-box" aria-hidden="true" />
                  <span>{item.text}</span>
                </label>
              ))}
            </div>
            {error("kinds")}
          </fieldset>
          <div className="nr-field">
            <label htmlFor={`${uid}-details`}>
              {content.detailsLabel}
            </label>
            <textarea id={`${uid}-details`} className="nr-input nr-textarea" rows={4} value={values.details} onChange={(event) => change("details", event.target.value)} />
          </div>
          {textInput("name", content.nameLabel, "/nameLabel", { type: "text", autoComplete: "name" })}
          {textInput("email", content.emailLabel, null, { type: "email", autoComplete: "email", inputMode: "email" })}
          {textInput("phone", content.phoneLabel, "/phoneLabel", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
          <button type="submit" className="nr-button nr-submit demo-press" disabled={!ready}>
            {content.submitCatering}
          </button>
        </>
      )}
      <p className="nr-form-note">Demo form. Nothing is sent or saved.</p>
    </form>
  );
}
