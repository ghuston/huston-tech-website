import assert from "node:assert/strict";
import { test } from "node:test";
import { openStatus, spanOn, specialFromRows, weekFromRows, type Hours } from "../site-blocks/demos/bakery/shared/hours.ts";

const week = weekFromRows([{ days: "Tuesday to Sunday", time: "7 am to 2 pm" }, { days: "Monday", time: "Closed" }]);
const rows = [
  { days: "Friday, December 25", time: "Closed" },
  { days: "Thursday, December 31 to Friday, January 1, 2027", time: "9 am to 12 pm" },
];

test("the bakery's days off are read as the page words them, with the year only when it is another one", () => {
  assert.deepEqual(specialFromRows(rows, 2026), [
    { from: "2026-12-25", to: "2026-12-25", span: null },
    { from: "2026-12-31", to: "2027-01-01", span: { open: 540, close: 720 } },
  ]);
  assert.deepEqual(specialFromRows([{ days: "Someday", time: "Closed" }], 2026), []);
});

test("a day off wins over the week, in the hero's line and in the pickup days", () => {
  const hours: Hours = { week, special: specialFromRows(rows, 2026) };
  const christmas = new Date(2026, 11, 25, 10, 0);
  assert.equal(spanOn(hours, christmas), null);
  assert.equal(openStatus(hours, christmas, "Open until {close}", "Opens {day} at {time}")?.open, false);
  assert.equal(openStatus({ week, special: [] }, christmas, "Open until {close}", "Opens {day} at {time}")?.open, true);
  assert.deepEqual(spanOn(hours, new Date(2027, 0, 1)), { open: 540, close: 720 });
});
