import { signIn, jsonRequest } from "./web-session";
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { createLocalTransaction, updateLocalTransaction, deleteLocalTransaction } from "@/lib/local-transactions";
import { updateAccount } from "@/lib/accounts-write";
import { setHouseholdSetting } from "@/lib/household";
import { splitTransaction } from "@/lib/split-transaction";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 's@example.com', 'x')").run();
let accounts = 0;

const balance = (id: string) => (db.prepare("SELECT ROUND(balance, 2) AS b FROM ynab_accounts WHERE id = ?").get(id) as { b: number }).b;
const parts = (account: string) =>
  (db.prepare("SELECT category, amount FROM transactions WHERE account_id = ? ORDER BY id").all(account) as { category: string; amount: number }[])
    .map((r) => [r.category, r.amount]);

// A fresh account holding 1000 with one purchase on it.
function purchase(amount: number): { id: string; account: string } {
  const account = `acc${++accounts}`;
  db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES (?, ?, 'checking', 1000, 1000, 1, 0, 'manual')")
    .run(account, `Account ${accounts}`);
  const made = createLocalTransaction(1, { account_id: account, amount, date: "2026-10-01", payee_name: "Shop", category: "Food" });
  assert.ok("id" in made);
  return { id: made.id, account };
}

const lines = (...list: [string, number][]) => list.map(([category, amount]) => ({ category, amount }));

before(() => signIn(1));

test("saving a split again keeps the purchase's total", () => {
  for (const [again, want] of [
    [lines(["Food", 20], ["Gifts", 20]), [["Food", -20], ["Gifts", -20]]],
    [lines(["Food", 25], ["Gifts", 15]), [["Food", -25], ["Gifts", -15]]],
    [lines(["Gifts", 15], ["Food", 25]), [["Gifts", -15], ["Food", -25]]],
    [lines(["Food", 40]), [["Food", -40]]],
  ] as const) {
    const { id, account } = purchase(40);
    assert.deepEqual(splitTransaction(1, id, lines(["Food", 25], ["Gifts", 15])), { parts: 2 });
    assert.deepEqual(splitTransaction(1, id, [...again]), { parts: again.length });
    assert.deepEqual(parts(account), want);
    assert.equal(balance(account), 960);
    deleteLocalTransaction(1, id);
    assert.equal(balance(account), 1000);
  }
});

test("parts that do not add up are refused and nothing changes", async () => {
  const { POST } = await import("@/app/api/ynab/transaction/split/route");
  const { id, account } = purchase(40);
  const send = async (splits: unknown[]) => {
    const res = await POST(jsonRequest("POST", { transaction_id: id, splits }));
    return { status: res.status, body: await res.json() };
  };

  assert.deepEqual(await send(lines(["Food", 30], ["Gifts", 30], ["Home", 5])), {
    status: 400,
    body: { error: "The parts add up to 65.00 but the transaction is 40.00", total: 40, sum: 65 },
  });
  assert.equal((await send(lines(["Food", 25]))).status, 400);
  for (const bad of [0, -5, "ten", null]) {
    const res = await send([{ category: "Food", amount: 40 }, { category: "Gifts", amount: bad }]);
    assert.equal(res.status, 400, String(bad));
  }
  assert.deepEqual(parts(account), [["Food", -40]]);
});

test("a rounding difference goes on the last part", () => {
  const { id, account } = purchase(40);
  splitTransaction(1, id, lines(["Food", 13.33], ["Gifts", 13.33], ["Home", 13.33]));
  assert.deepEqual(parts(account), [["Food", -13.33], ["Gifts", -13.33], ["Home", -13.34]]);
});

// A loan of 1000 paid from a fresh account through its own category.
function loanPayment(amount: number): { id: string; loan: string; category: string } {
  const { id, account } = purchase(amount);
  const loan = `loan_${account}`;
  const category = `Pay ${loan}`;
  db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES (?, ?, 'otherDebt', -1000, -1000, 0, 0, 'manual')").run(loan, loan);
  db.prepare("INSERT INTO categories (name, group_name, debt_account_id) VALUES (?, 'Debts', ?)").run(category, loan);
  updateLocalTransaction(1, { transaction_id: id, category });
  assert.equal(balance(loan), -1000 + amount);
  return { id, loan, category };
}

test("splitting a loan payment books its part on the loan once", () => {
  setHouseholdSetting("linked_payments_since", "2000-01-01");
  for (const loanFirst of [true, false]) {
    const { id, loan, category } = loanPayment(100);
    const split = lines(["Fees", 40], [category, 60]);
    splitTransaction(1, id, loanFirst ? split.reverse() : split);
    assert.equal(balance(loan), -940);
    splitTransaction(1, id, lines(["Fees", 40], ["Gifts", 60]));
    assert.equal(balance(loan), -1000);
  }
});

test("splitting a payment older than the loan's reconciliation keeps its part on the loan", () => {
  const { id, loan, category } = loanPayment(100);
  updateAccount(1, { id: loan, balance: -900.01 });
  splitTransaction(1, id, lines(["Fees", 40], [category, 60]));
  assert.equal(balance(loan), -940.01);
});

test("saving a split purchase as one row merges its parts", async () => {
  const { PUT } = await import("@/app/api/ynab/transaction/route");
  // The web sends the whole purchase; 25 is also the first part's own amount.
  for (const amount of [40, 25]) {
    const { id, account } = purchase(40);
    splitTransaction(1, id, lines(["Food", 25], ["Gifts", 15]));
    const res = await PUT(jsonRequest("PUT", { transaction_id: id, amount, payee_name: "Shop", account_id: account, date: "2026-10-01", category: "Food" }));
    assert.equal(res.status, 200);
    assert.deepEqual(parts(account), [["Food", -amount]]);
    assert.equal(balance(account), 1000 - amount);
    assert.equal((db.prepare("SELECT split_group FROM transactions WHERE ynab_id = ?").get(id) as { split_group: string }).split_group, "");
  }

  // An API caller that sends the purchase's whole amount means the same.
  const { id, account } = purchase(40);
  splitTransaction(1, id, lines(["Food", 25], ["Gifts", 15]));
  updateLocalTransaction(1, { transaction_id: id, amount: 40, category: "Food" });
  assert.deepEqual(parts(account), [["Food", -40]]);
  assert.equal(balance(account), 960);
});

test("a part's id stands for its purchase, and new parts never reuse a taken id", () => {
  const { id, account } = purchase(40);
  splitTransaction(1, id, lines(["Food", 25], ["Gifts", 15]));
  const part = `split_${id}_1`;
  assert.equal("error" in splitTransaction(1, part, lines(["Gifts", 10], ["Home", 5])), true);
  splitTransaction(1, part, lines(["Food", 20], ["Gifts", 20]));
  assert.deepEqual(parts(account), [["Food", -20], ["Gifts", -20]]);

  // Data from before this fix: the part has become a purchase of its own.
  db.prepare("UPDATE transactions SET split_group = ynab_id WHERE ynab_id = ?").run(part);
  splitTransaction(1, id, lines(["Food", 5], ["Gifts", 15]));
  assert.deepEqual(parts(account), [["Food", -5], ["Gifts", -20], ["Gifts", -15]]);
  assert.equal(balance(account), 960);
});

test("a part's own amount can change, and deleting it deletes the purchase", () => {
  const { id, account } = purchase(40);
  splitTransaction(1, id, lines(["Food", 25], ["Gifts", 15]));
  const part = `split_${id}_1`;
  updateLocalTransaction(1, { transaction_id: part, amount: 20, category: "Gifts" });
  assert.deepEqual(parts(account), [["Food", -25], ["Gifts", -20]]);
  assert.equal(balance(account), 955);
  deleteLocalTransaction(1, part);
  assert.deepEqual(parts(account), []);
  assert.equal(balance(account), 1000);
});

test("parts keep the purchase's exclude and cleared marks", () => {
  const { id, account } = purchase(40);
  db.prepare("UPDATE transactions SET budget_excluded = 1, cleared = 'uncleared', approved = 0 WHERE ynab_id = ?").run(id);
  splitTransaction(1, id, lines(["Food", 25], ["Gifts", 15]));
  const marks = db.prepare("SELECT DISTINCT budget_excluded, cleared, approved FROM transactions WHERE account_id = ?").all(account);
  assert.deepEqual(marks.map((m) => ({ ...(m as object) })), [{ budget_excluded: 1, cleared: "uncleared", approved: 0 }]);
});

test("an edit to a split purchase reaches all its parts", () => {
  const { id, account } = purchase(40);
  const other = purchase(10).account;
  splitTransaction(1, id, lines(["Food", 25], ["Gifts", 15]));
  updateLocalTransaction(1, { transaction_id: id, account_id: other, date: "2026-09-30", payee_name: "Market", memo: "Trip", budget_excluded: true });
  assert.equal(balance(account), 1000);
  assert.equal(balance(other), 950);
  const rows = db.prepare("SELECT date, payee, memo, account_id, budget_excluded FROM transactions WHERE split_group = ?").all(id);
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.deepEqual({ ...(row as object) }, { date: "2026-09-30", payee: "Market", memo: "Trip", account_id: other, budget_excluded: 1 });
  }
});
