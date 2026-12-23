// The made-up booking arithmetic for Overprint Studio (docs/demos.md). Pure and import-free: the same input always gives
// the same days, seats and prices, so the page looks the same on every visit and a test can check it.

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export const WEEKDAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
export const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

export type Session = { day: (typeof WEEKDAYS)[number]; time: string };
export type ClassItem = { name: string; length: string; seats: number; make: string; sessions: readonly Session[] };

/** One calendar day in the strip. `iso` is YYYY-MM-DD. */
export type Day = { iso: string; weekday: number; dom: number; month: number; year: number };

/** Today's date as a number such as 20261214, the one thing that depends on the visitor's clock. */
export function todayStamp(now: Date): number {
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

export function isoOf(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function dayOf(date: Date): Day {
  return { iso: isoOf(date), weekday: date.getDay(), dom: date.getDate(), month: date.getMonth(), year: date.getFullYear() };
}

/** The next `count` days, starting tomorrow. */
export function upcomingDays(stamp: number, count = 14): Day[] {
  const year = Math.floor(stamp / 10000);
  const month = Math.floor((stamp % 10000) / 100) - 1;
  const dom = stamp % 100;
  return Array.from({ length: count }, (_, i) => dayOf(new Date(year, month, dom + 1 + i)));
}

/** The date `offset` days from today as YYYY-MM-DD. */
export function isoFromToday(stamp: number, offset: number): string {
  const year = Math.floor(stamp / 10000);
  const month = Math.floor((stamp % 10000) / 100) - 1;
  return isoOf(new Date(year, month, (stamp % 100) + offset));
}

export function dayFromIso(iso: string): Day {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  return dayOf(new Date(y, m - 1, d));
}

/** "10:00 am" to minutes since midnight, or null when it does not read as a time. */
export function parseTime(text: string): number | null {
  const match = /^\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?\s*$/i.exec(text);
  if (match === null) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2] ?? "0");
  if (hour < 1 || hour > 12 || minute > 59) return null;
  return ((hour % 12) + (match[3]?.toLowerCase() === "p" ? 12 : 0)) * 60 + minute;
}

/** The times a class runs on a weekday, earliest first. */
export function timesOn(item: ClassItem, weekday: number): string[] {
  return item.sessions
    .filter((s) => WEEKDAYS.indexOf(s.day) === weekday)
    .map((s) => s.time)
    .sort((a, b) => (parseTime(a) ?? 0) - (parseTime(b) ?? 0));
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Out of ten, by the hash of class, day and time: one in ten is sold out, a few are nearly full, most have room.
const OPEN_SEATS = [0, 6, 5, 0, 3, 2, 1, 5, 6, 4] as const;

/** Seats left for one class on one day at one time (made up, but the same every time). Never more than the class holds. */
export function seatsLeft(item: ClassItem, iso: string, time: string): number {
  const open = OPEN_SEATS[hash(`${item.name}|${iso}|${time}`) % OPEN_SEATS.length] ?? 0;
  return Math.min(open, item.seats);
}

/** The most people one booking can hold at that time. */
export function partyLimit(left: number): number {
  return Math.min(6, left);
}

export function money(amount: number): string {
  const cents = Math.round(amount * 100);
  return `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}

/** "Saturday, December 19". */
export function longDate(day: Day): string {
  return `${WEEKDAYS_LONG[day.weekday]}, ${MONTHS_LONG[day.month]} ${day.dom}`;
}

/** "Sat, Dec 19". */
export function shortDate(day: Day): string {
  return `${WEEKDAYS[day.weekday]}, ${MONTHS[day.month]} ${day.dom}`;
}

const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A demo gift certificate code such as OP-GIFT-7K2Q. `pick` returns a number in [0, 1), so the caller supplies the randomness. */
export function makeGiftCode(pick: () => number): string {
  let tail = "";
  for (let i = 0; i < 4; i += 1) tail += CODE_LETTERS[Math.floor(pick() * CODE_LETTERS.length)] ?? "A";
  return `OP-GIFT-${tail}`;
}

/** A booking number such as OP-2417. */
export function makeBookingNumber(pick: () => number): string {
  return `OP-${1000 + Math.floor(pick() * 9000)}`;
}

export function normalizeCode(text: string): string {
  return text.trim().toUpperCase().replace(/\s+/g, "");
}

/** Loose address check for the demo's own inline message (the browser's type="email" rules are the first line). */
export function looksLikeEmail(text: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim());
}

/** The number in a price the owner typed ("$68", "$1,200.50"), or 0 when it holds none. */
export function priceAmount(text: string): number {
  const found = /\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?/.exec(text);
  return found === null ? 0 : Number(found[0].replaceAll(",", ""));
}
