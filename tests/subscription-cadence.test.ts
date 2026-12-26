import { test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { createBill, updateBill } from "@/lib/bills-write";
import { createSubscription, updateSubscription } from "@/lib/subscriptions";
import { makeTargetResolver } from "@/lib/budget-math";
import { billDueInMonth, billDueInYearMonth } from "@/lib/bills";

getDb().prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 's@example.com', 'x')").run();
const row = (id: number) =>
  getDb().prepare("SELECT interval_months, due_month FROM subscriptions WHERE id = ?").get(id) as { interval_months: number; due_month: number | null };

test("a subscription can recur yearly and falls due only in its month", () => {
  const created = createSubscription({ name: "Strava", amount: 69.99, due_day: 1, interval_months: 12, due_month: 10 });
  assert.ok("id" in created);
  const sub = row(created.id);
  assert.deepEqual(sub, { interval_months: 12, due_month: 10 });
  assert.equal(billDueInYearMonth(sub, "2026-10"), true);
  assert.equal(billDueInYearMonth(sub, "2026-11"), false);
  updateSubscription({ id: created.id, interval_months: 1 });
  assert.deepEqual(row(created.id), { interval_months: 1, due_month: null }, "back to monthly drops the month");
});

test("a category linked to a yearly subscription sets aside a twelfth a month", () => {
  const created = createSubscription({ name: "Yearly", amount: 120, due_day: 5, interval_months: 12, due_month: 3 });
  assert.ok("id" in created);
  const resolve = makeTargetResolver(getDb(), "2026-10");
  const target = resolve({ id: 999, subscription_id: created.id } as Parameters<typeof resolve>[0], 0);
  assert.equal(target.target_monthly, 10);
});

test("changing only the interval keeps the month a bill or subscription falls in", () => {
  const sub = createSubscription({ name: "Paper", amount: 90, due_day: 20, interval_months: 12, due_month: 12 });
  const bill = createBill(1, { name: "Insurance", amount: 280, due_day: 20, interval_months: 12, due_month: 12 });
  assert.ok("id" in sub && "id" in bill);
  const billRow = () => getDb().prepare("SELECT interval_months, due_month FROM recurring_bills WHERE id = ?").get(bill.id);
  updateSubscription({ id: sub.id, interval_months: 6 });
  updateBill({ id: bill.id, interval_months: 6 });
  assert.deepEqual([row(sub.id), billRow()], [{ interval_months: 6, due_month: 12 }, { interval_months: 6, due_month: 12 }]);
  // A monthly one has no month yet: it falls due this month first.
  updateBill({ id: bill.id, interval_months: 1 });
  updateBill({ id: bill.id, interval_months: 3 });
  assert.deepEqual(billRow(), { interval_months: 3, due_month: new Date().getMonth() + 1 });
});

test("only intervals that fall in the same months every year can be saved", () => {
  const odd = { amount: 10, due_day: 5, interval_months: 5, due_month: 1 };
  assert.ok("error" in createBill(1, { name: "Odd", ...odd }) && "error" in createSubscription({ name: "Odd", ...odd }));
  const bill = createBill(1, { name: "Even", ...odd, interval_months: 4 });
  assert.ok("id" in bill);
  assert.ok(updateBill({ id: bill.id, interval_months: 24, amount: 99 }).error);
  assert.deepEqual(getDb().prepare("SELECT amount, interval_months FROM recurring_bills WHERE id = ?").get(bill.id), { amount: 10, interval_months: 4 });
  // A row from before the rule can still be edited, and every screen puts it in the same months.
  getDb().prepare("UPDATE recurring_bills SET interval_months = 5 WHERE id = ?").run(bill.id);
  assert.deepEqual(updateBill({ id: bill.id, interval_months: 5, amount: 12 }), { found: true });
  for (let month = 1; month <= 12; month++) {
    assert.equal(billDueInYearMonth(odd, `2027-${String(month).padStart(2, "0")}`), billDueInMonth(odd, month));
  }
});
