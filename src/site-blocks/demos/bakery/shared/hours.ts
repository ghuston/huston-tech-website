// Clock and week helpers for the bakery demo (docs/demos.md). Pure functions plus one reader of the hours table, which is
// the page's single source of the week's hours: the hero's "open now" line, today's row and the order form's pickup days all
// read it in the browser, after the page has loaded (the server cannot know the visitor's clock).

/** Opening and closing as minutes after midnight, or null for a closed day. */
export type Span = { open: number; close: number } | null;
/** Seven spans, indexed like Date.getDay(): 0 is Sunday. */
export type Week = Span[];

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** The id the hours block gives its table; other blocks read the week from it. */
export const HOURS_TABLE_ID = "bakery-hours-table";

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

/** Reads the hours table: each row carries `data-weekday` (0 to 6) and its hours text in the cell. Null when the table is not on the page. */
export function readWeek(doc: Document = document): Week | null {
  const table = doc.getElementById(HOURS_TABLE_ID);
  if (table === null) return null;
  const week: Week = [null, null, null, null, null, null, null];
  for (const row of table.querySelectorAll("tbody tr")) {
    const day = Number(row.getAttribute("data-weekday"));
    if (!Number.isInteger(day) || day < 0 || day > 6) continue;
    week[day] = parseSpan(row.querySelector("td")?.textContent ?? "");
  }
  return week;
}

export type OpenStatus = { open: boolean; text: string };

/** The "open now" sentence for a moment, from the two templates in the page file ({close}, {day}, {time} are filled in). */
export function openStatus(week: Week, now: Date, openText: string, closedText: string): OpenStatus | null {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const today = week[now.getDay()] ?? null;
  if (today !== null && minutes >= today.open && minutes < today.close) {
    return { open: true, text: openText.replace("{close}", formatClock(today.close)) };
  }
  for (let ahead = 0; ahead < 8; ahead += 1) {
    const dayIndex = (now.getDay() + ahead) % 7;
    const span = week[dayIndex] ?? null;
    if (span === null) continue;
    if (ahead === 0 && minutes >= span.open) continue;
    const day = ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : (WEEKDAYS[dayIndex] ?? "");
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
