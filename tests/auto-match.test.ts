import { test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { createLocalTransaction, deleteLocalTransaction, updateLocalTransaction } from "@/lib/local-transactions";
import { autoMatchMonth } from "@/lib/matching";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 't@example.com', 'x')").run();
db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES ('chk', 'Checking', 'checking', 500, 500, 1, 0, 'manual')").run();

const bill = (name: string) =>
  Number(db.prepare("INSERT INTO recurring_bills (user_id, name, amount, due_day) VALUES (1, ?, 20, 10)").run(name).lastInsertRowid);
const pattern = (id: number, p: string) =>
  db.prepare("INSERT INTO payee_matches (source_type, source_id, payee_pattern) VALUES ('bill', ?, ?)").run(id, p);
const isPaid = (id: number, month: string) =>
  !!db.prepare("SELECT 1 FROM monthly_matches WHERE source_type = 'bill' AND source_id = ? AND month = ?").get(id, month);

test("a transaction added outside the web sync marks its bill paid", () => {
  const id = bill("Phone");
  pattern(id, "*Phone Co*");

  createLocalTransaction(1, { account_id: "chk", amount: 20, date: "2026-12-10", payee_name: "Phone Co Finland" });

  assert.equal(isPaid(id, "2026-12"), true);
});

test("matching a month reads that month's stored transactions", () => {
  const id = bill("Power");
  pattern(id, "*Power*");
  db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, memo, account_id, approved, cleared) VALUES (1, 'synci_1', '2026-11-30', -80, 'Power Oy', '', 'Synci', 'chk', 1, 'cleared')").run();

  autoMatchMonth("2026-11");

  assert.equal(isPaid(id, "2026-11"), true);
  assert.equal(isPaid(id, "2026-12"), false);
});

test("a bill follows its payment when that is deleted, moved or turned into income", () => {
  const id = bill("Water");
  pattern(id, "Water Works");
  const pay = (date: string) => {
    const made = createLocalTransaction(1, { account_id: "chk", amount: 30, date, payee_name: "Water Works" });
    assert.ok("id" in made);
    return made.id;
  };

  deleteLocalTransaction(1, pay("2026-09-03"));
  assert.equal(isPaid(id, "2026-09"), false);

  const first = pay("2026-09-04");
  pay("2026-09-20");
  deleteLocalTransaction(1, first);
  assert.equal(isPaid(id, "2026-09"), true);

  const moved = pay("2026-08-31");
  updateLocalTransaction(1, { transaction_id: moved, date: "2026-07-31" });
  assert.deepEqual([isPaid(id, "2026-08"), isPaid(id, "2026-07")], [false, true]);

  updateLocalTransaction(1, { transaction_id: moved, payee_name: "Water" });
  assert.equal(isPaid(id, "2026-07"), true);
  updateLocalTransaction(1, { transaction_id: moved, inflow: true, amount: 30 });
  assert.equal(isPaid(id, "2026-07"), false);
});

test("a refund does not pay a bill, and money out is not income", () => {
  const id = bill("Gym");
  pattern(id, "Gym");
  createLocalTransaction(1, { account_id: "chk", amount: 20, inflow: true, date: "2026-06-03", payee_name: "Gym" });
  assert.equal(isPaid(id, "2026-06"), false);

  db.prepare("INSERT INTO payee_matches (source_type, source_id, payee_pattern) VALUES ('income', 77, 'Employer')").run();
  createLocalTransaction(1, { account_id: "chk", amount: 20, date: "2026-06-03", payee_name: "Employer" });
  assert.equal(db.prepare("SELECT COUNT(*) FROM monthly_matches WHERE source_type = 'income' AND source_id = 77").pluck().get(), 0);
});
