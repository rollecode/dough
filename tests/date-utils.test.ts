import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDuration, resolveDayInMonth, nextOccurrence, longDate } from "@/lib/date-utils";

test("resolveDayInMonth clamps past the month end", () => {
  assert.equal(resolveDayInMonth(31, 2026, 5), 30);
  assert.equal(resolveDayInMonth(31, 2026, 1), 28);
  assert.equal(resolveDayInMonth(0, 2028, 1), 29);
  assert.equal(resolveDayInMonth(15, 2026, 0), 15);
});

test("nextOccurrence rolls to next month once the day has passed", () => {
  assert.deepEqual(nextOccurrence(10, new Date(2026, 8, 21)), new Date(2026, 9, 10));
  assert.deepEqual(nextOccurrence(25, new Date(2026, 8, 21)), new Date(2026, 8, 25));
  assert.deepEqual(nextOccurrence(31, new Date(2026, 0, 31)), new Date(2026, 0, 31));
});

test("longDate names the weekday before the date", () => {
  assert.equal(longDate("2026-12-19", "fi"), "Lauantai, 19.12.2026");
  assert.equal(longDate("2026-12-19", "en"), "Saturday, 19.12.2026");
  assert.equal(longDate("2027-01-04", "fi"), "Maanantai, 4.1.2027");
});

test("a duration breaks between the years and the months only", () => {
  assert.equal(formatDuration(42, "fi"), "3\u00a0vuotta 6\u00a0kuukautta");
  assert.equal(formatDuration(13, "en"), "1\u00a0year 1\u00a0month");
});
