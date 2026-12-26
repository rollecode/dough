import { test } from "node:test";
import assert from "node:assert/strict";
import { netWorthProjection } from "@/lib/net-worth-projection";

const debt = (balance: number, minimumPayment: number) => ({ balance, interestRate: 0, minimumPayment, monthlyTarget: 0 });
const project = (debts: ReturnType<typeof debt>[], currentNetWorth = 0) =>
  netWorthProjection({ currentNetWorth, investments: [], debts, monthlyHistory: [], currentYear: 2027, years: 5 }).timeline.map((p) => p.netWorth);

test("a paid debt's payment goes to the next debt, then to savings", () => {
  const years = [0, 12600, 25200, 37800, 50400, 63000];
  assert.deepEqual(project([debt(4000, 50), debt(8000, 1000)]), years);
  assert.deepEqual(project([debt(12000, 1050)]), years);
});

test("a debt already paid frees no payment", () => {
  assert.deepEqual(project([debt(0, 280)], 1000), [1000, 1000, 1000, 1000, 1000, 1000]);
});
