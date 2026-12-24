// Clock and week helpers for the bakery demo (docs/demos.md). Pure functions plus one reader of the hours on the page (the
// DemoHours list of the hours section), which the editor redraws when the owner changes them: the hero's "open now" line, today's row and the order form's pickup days all
// read it in the browser, after the page has loaded (the server cannot know the visitor's clock).

/** Opening and closing as minutes after midnight, or null for a closed day. */
export type Span = { open: number; close: number } | null;
/** Seven spans, indexed like Date.getDay(): 0 is Sunday. */
export type Week = Span[];

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** The id the hours block gives its list of hours; other blocks read the week from it. */
export const HOURS_LIST_ID = "bakery-hours-list";

const CLOCK = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/i;

function clock(text: string, fallbackPm: boolean | null): { minutes: number; pm: boolean | null } | null {
  const m = CLOCK.exec(text);
  if (m === null) return null;
  const hour = Number(m[1]);
  const minute = m[2] === undefined ? 0 : Number(m[2]);
  if (hour < 1 || hour > 12 || minute > 59) return null;
  const mark = m[3]?.toLowerCase().startsWith("p") ?? null;
  const pm = mark ?? fallbackPm;
  if (pm === null) return { minutes: (hour % 12) * 60 + minute, pm: null };
  return { minutes: (hour % 12) * 60 + minute + (pm ? 720 : 0), pm: mark };
}

/** "6:30 am to 2 pm" (or "to", a dash) as a span; anything else, "Closed" included, is null. */
export function parseSpan(text: string): Span {
  const parts = text.split(/\s+to\s+|\s*[-\u2013\u2014]\s*/i);
  if (parts.length !== 2) return null;
  const end = clock(parts[1] ?? "", null);
  const start = clock(parts[0] ?? "", end?.pm ?? null);
  if (start === null || end === null) return null;
  let open = start.minutes;
  // "7 to 3 pm": the start borrowed pm from the end; if that puts it after the close, it was the morning.
  if (open >= end.minutes) open -= 720;
  if (open < 0 || open >= end.minutes) return null;
  return { open, close: end.minutes };
}

/** 390 is "6:30 am", 840 is "2 pm". */
export function formatClock(minutes: number): string {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}${m === 0 ? "" : `:${String(m).padStart(2, "0")}`} ${h24 < 12 ? "am" : "pm"}`;
}

/** Half-hour pickup times inside a day's hours: the opening time up to half an hour before closing. */
export function slotsFor(span: Span): { value: string; label: string }[] {
  if (span === null) return [];
  const out: { value: string; label: string }[] = [];
  for (let t = span.open; t <= span.close - 30; t += 30) out.push({ value: String(t), label: formatClock(t) });
  return out;
}

/** The days one row of hours stands for, as Date.getDay() numbers: "Monday", "Monday and Tuesday" or "Wednesday to Friday". */
export function daysOfRun(label: string): number[] {
  const named = label
    .split(/\s+(?:and|to)\s+/i)
    .map((word) => WEEKDAYS.findIndex((day) => day.toLowerCase() === word.trim().toLowerCase()));
  const first = named[0] ?? -1;
  const last = named[named.length - 1] ?? -1;
  if (first < 0 || last < 0) return [];
  if (!/\s+to\s+/i.test(label)) return named.filter((day) => day >= 0);
  const run = [first];
  for (let day = first; day !== last; ) {
    day = (day + 1) % 7;
    run.push(day);
  }
  return run;
}

/** The week from the rows of hours; a day no row names is closed. */
export function weekFromRows(rows: readonly { days: string; time: string }[]): Week {
  const week: Week = [null, null, null, null, null, null, null];
  for (const row of rows) for (const day of daysOfRun(row.days)) week[day] = parseSpan(row.time);
  return week;
}

/** A day off or different hours: the first and last day as YYYY-MM-DD, and the span (null is closed). */
export type SpecialDays = { from: string; to: string; span: Span };
/** What the hours section says: the week, and the days that differ from it. */
export type Hours = { week: Week; special: SpecialDays[] };

const MONTHS_LONG = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const DAY_WORDS = /([a-z]+) (\d{1,2})(?:, (\d{4}))?$/i;

/** The special rows as the page words them ("Friday, December 25", "Thursday, December 24 to Saturday, December 26"). The year shows only when it is not `thisYear`. */
export function specialFromRows(rows: readonly { days: string; time: string }[], thisYear: number): SpecialDays[] {
  const day = (text: string): string | null => {
    const m = DAY_WORDS.exec(text.trim());
    const month = MONTHS_LONG.indexOf((m?.[1] ?? "").toLowerCase());
    if (m === null || month < 0) return null;
    return `${m[3] ?? thisYear}-${String(month + 1).padStart(2, "0")}-${(m[2] ?? "").padStart(2, "0")}`;
  };
  return rows.flatMap((row) => {
    const ends = row.days.split(/\s+to\s+/i);
    const from = day(ends[0] ?? "");
    const to = day(ends[ends.length - 1] ?? "");
    return from === null || to === null ? [] : [{ from, to, span: parseSpan(row.time) }];
  });
}

/** The hours on one date: a day off or different hours win over the week. */
export function spanOn(hours: Hours, date: Date): Span {
  const iso = isoDate(date);
  const special = hours.special.find((entry) => entry.from <= iso && iso <= entry.to);
  return special === undefined ? (hours.week[date.getDay()] ?? null) : special.span;
}

const rowsOf = (list: Element | null | undefined) =>
  [...(list?.querySelectorAll(":scope > div") ?? [])].map((row) => ({ days: row.querySelector("dt")?.textContent ?? "", time: row.querySelector("dd")?.textContent ?? "" }));

/** Reads the hours on the page: the week and, in the list after it, the days off and different hours. Null when there are none. */
export function readHours(doc: Document = document): Hours | null {
  const list = doc.getElementById(HOURS_LIST_ID);
  const rows = rowsOf(list);
  if (rows.length === 0) return null;
  const next = list?.nextElementSibling;
  const special = next instanceof HTMLElement && next.tagName === "DL" && !next.hidden ? rowsOf(next) : [];
  return { week: weekFromRows(rows), special: specialFromRows(special, new Date().getFullYear()) };
}

/** Calls back when the rows of hours are redrawn (the editor does that, and adds the second list). Returns how to stop. */
export function watchHours(onChange: () => void): () => void {
  const box = document.getElementById(HOURS_LIST_ID)?.parentElement;
  if (!box) return () => undefined;
  const observer = new MutationObserver(onChange);
  observer.observe(box, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
  return () => observer.disconnect();
}

export type OpenStatus = { open: boolean; text: string };

/** The "open now" sentence for a moment, from the two templates in the page file ({close}, {day}, {time} are filled in). */
export function openStatus(hours: Hours, now: Date, openText: string, closedText: string): OpenStatus | null {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const today = spanOn(hours, now);
  if (today !== null && minutes >= today.open && minutes < today.close) {
    return { open: true, text: openText.replace("{close}", formatClock(today.close)) };
  }
  for (let ahead = 0; ahead < 8; ahead += 1) {
    const date = addDays(now, ahead);
    const span = spanOn(hours, date);
    if (span === null) continue;
    if (ahead === 0 && minutes >= span.open) continue;
    const day = ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : (WEEKDAYS[date.getDay()] ?? "");
    return { open: false, text: closedText.replace("{day}", day).replace("{time}", formatClock(span.open)) };
  }
  return null;
}

/** A local calendar date as YYYY-MM-DD. */
export function isoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** The local date n days after `from`, at noon so a daylight-saving change never moves the day. */
export function addDays(from: Date, days: number): Date {
  return new Date(from.getFullYear(), from.getMonth(), from.getDate() + days, 12, 0, 0);
}

/** A YYYY-MM-DD string as a local date at noon, or null when it is not a real date. */
export function fromIso(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (m === null) return null;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
  return isoDate(date) === value ? date : null;
}

/** "Wednesday, Dec 16". */
export function longDay(date: Date): string {
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`;
}
