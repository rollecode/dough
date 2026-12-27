import { test } from "node:test";
import assert from "node:assert/strict";
import { assumesPayment, calculatePayoff, snowball, avalanche } from "@/lib/debt-payoff";

const debts = [
  { balance: 1810, interestRate: 0, minimumPayment: 100 },
  { balance: 460.38, interestRate: 0, minimumPayment: 35.97 },
  { balance: 1626.32, interestRate: 0, minimumPayment: 385.67 },
  { balance: 427, interestRate: 0, minimumPayment: 17.2 },
];

test("a paid-off debt's payment moves on to the next one", () => {
  // 4 323,70 € at 538,84 € a month is gone in the ninth month.
  assert.equal(snowball(debts).months, 9);
});

test("without interest the order cannot change how long it takes", () => {
  assert.equal(avalanche(debts).months, snowball(debts).months);
});

test("an extra payment shortens it", () => {
  assert.ok(snowball(debts, 300).months < snowball(debts).months);
});

test("interest still makes it longer than the balance alone", () => {
  const withInterest = debts.map((d) => ({ ...d, interestRate: 20 }));
  assert.ok(snowball(withInterest).months >= snowball(debts).months);
  assert.ok(snowball(withInterest).totalInterest > 0);
});

test("the months are named in the reader's language, English for the API", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 26) });
  const byBalance = (a: { balance: number }, b: { balance: number }) => a.balance - b.balance;
  assert.equal(calculatePayoff(debts, 0, byBalance, "fi").timeline[0].month, "joulu 26");
  assert.equal(snowball(debts).timeline[0].month, "Dec 26");
});

test("a payoff counted on the 31st names each month once", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 31) });
  const months = snowball(debts).timeline.map((p) => p.month);
  assert.deepEqual(months.slice(0, 4), ["Dec 26", "Jan 27", "Feb 27", "Mar 27"]);
});

test("a debt left after ten years is not cleared, one paid in the last month is", () => {
  assert.equal(snowball([{ balance: 150000, interestRate: 4, minimumPayment: 700 }]).cleared, false);
  assert.equal(snowball([{ balance: 12000, interestRate: 0, minimumPayment: 100 }]).cleared, true);
});

test("a payment is assumed only for a debt still owed that has none", () => {
  const owed = { balance: 1000, interestRate: 0, minimumPayment: 100 };
  const unpaid = { balance: 1000, interestRate: 0, minimumPayment: 0 };
  const cleared = { balance: 0, interestRate: 0, minimumPayment: 0 };
  assert.equal(assumesPayment([owed, unpaid]), true);
  assert.equal(assumesPayment([owed, cleared]), false);
  assert.equal(snowball([owed, cleared]).months, 10);
  assert.equal(snowball([unpaid]).months, 20);
});
