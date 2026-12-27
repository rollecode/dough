import { apiRequest } from "./web-session";
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { localDateIso } from "@/lib/date-utils";
import { createAccount, updateAccount } from "@/lib/accounts-write";
import { cashFlowForMonth } from "@/lib/budget-math";
import { isTransfer } from "@/lib/transaction-utils";
import { applyAutoAssign } from "@/lib/auto-assign";
import { moveBudget } from "@/lib/budget-writes";
import { GET } from "@/app/api/v1/budget/route";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'r@example.com', 'x')").run();
const today = localDateIso();
const month = today.slice(0, 7);
const monthFrom = (offset: number) => {
  const d = new Date();
  return localDateIso(new Date(d.getFullYear(), d.getMonth() + offset, 1)).slice(0, 7);
};

let rows = 0;
const addAccount = (id: string, balance: number, onBudget = 1) =>
  db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed) VALUES (?, ?, 'checking', ?, ?, ?, 0)").run(id, id, balance, balance, onBudget);
const addCategory = (name: string, assigned = 0, when = month) => {
  const id = Number(db.prepare("INSERT INTO categories (name, group_name) VALUES (?, 'Group')").run(name).lastInsertRowid);
  if (assigned) db.prepare("INSERT INTO monthly_category_budgets (month, category_id, budgeted) VALUES (?, ?, ?)").run(when, id, assigned);
  return id;
};
// A purchase the bank brought in; the account's balance already has it.
const spend = (amount: number, category: string, over: { account?: string; payee?: string; date?: string } = {}) =>
  db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, account_id) VALUES (1, ?, ?, ?, ?, ?, ?)")
    .run(`synci_${++rows}`, over.date ?? today, -amount, over.payee ?? "Shop", category, over.account ?? "Main");

async function budget(when = month) {
  const body = await (await GET(await apiRequest(`/api/v1/budget?month=${when}`))).json();
  const available = Object.fromEntries(body.categories.map((c: { name: string; available: number }) => [c.name, c.available]));
  return { left: body.ready_to_assign as number, available };
}

beforeEach(() => {
  db.exec("DELETE FROM transactions; DELETE FROM monthly_category_budgets; DELETE FROM category_opening_balances; DELETE FROM categories; DELETE FROM ynab_accounts; DELETE FROM ynab_month_budget; DELETE FROM income_sources; DELETE FROM category_targets");
  db.exec("DELETE FROM household_settings WHERE key = 'budget_excluded_accounts'");
  // Bank data has started: Ready to Assign follows the balances.
  spend(0, "", { date: `${monthFrom(-2)}-01` });
});

test("an opening balance counts before anything is assigned or spent", async () => {
  addAccount("Main", 1500);
  const buffer = addCategory("Buffer");
  const trip = addCategory("Trip");
  db.prepare("INSERT INTO category_opening_balances (category_id, anchor_month, balance) VALUES (?, ?, 500)").run(buffer, monthFrom(-1));
  assert.deepEqual(await budget(), { left: 1000, available: { Buffer: 500, Trip: 0 } });
  assert.deepEqual(moveBudget({ month, from_category_id: buffer, to_category_id: trip, amount: 200 }), { moved: 200 });
});

test("a new loan or investment stays off the budget unless the caller says otherwise", async () => {
  addAccount("Main", 1000);
  createAccount(1, { name: "Loan", type: "otherDebt", balance: -1000 });
  createAccount(1, { name: "Fund", type: "otherAsset", balance: 5000 });
  assert.equal((await budget()).left, 1000);
  createAccount(1, { name: "Card", type: "creditCard", balance: -200 });
  assert.equal((await budget()).left, 800);
  createAccount(1, { name: "Pot", type: "otherAsset", balance: 50, on_budget: true });
  assert.equal((await budget()).left, 850);
});

test("a purchase from an account left out of the budget changes nothing in it", async () => {
  addAccount("Main", 1000);
  addAccount("Own", 300);
  db.prepare("INSERT INTO household_settings (key, value) VALUES ('budget_excluded_accounts', '[\"Own\"]')").run();
  addCategory("Lunch", 200);
  spend(200, "Lunch", { account: "Own" });
  assert.deepEqual(await budget(), { left: 800, available: { Lunch: 200 } });
  db.prepare("UPDATE household_settings SET value = 'broken' WHERE key = 'budget_excluded_accounts'").run();
  assert.equal((await budget()).available.Lunch, 0);
});

test("hiding a category keeps the money it holds", async () => {
  addAccount("Main", 1000);
  const car = addCategory("Car", 400, monthFrom(-1));
  addCategory("Trip");
  assert.equal((await budget()).left, 600);
  db.prepare("UPDATE categories SET is_active = 0 WHERE id = ?").run(car);
  assert.deepEqual(await budget(), { left: 600, available: { Car: 400, Trip: 0 } });
  // Income filed under a hidden inflow category is money to assign, never money it holds.
  db.prepare("INSERT INTO categories (name, group_name, is_active) VALUES ('Inflow: Ready to Assign', '', 0)").run();
  spend(-50, "Inflow: Ready to Assign");
  assert.equal((await budget()).left, 600);
});

test("next month has the same money left to assign, and no more is handed out", async () => {
  addAccount("Main", 700);
  addCategory("Food");
  const rent = addCategory("Rent");
  spend(-1000, "Inflow: Ready to Assign", { date: `${monthFrom(-1)}-02` });
  spend(300, "Food", { date: `${monthFrom(-1)}-05` });
  db.prepare("INSERT INTO income_sources (user_id, name, amount, expected_day, is_active) VALUES (1, 'Pay', 2000, 25, 1)").run();
  db.prepare("INSERT INTO category_targets (category_id, monthly_amount) VALUES (?, 1000)").run(rent);
  const next = monthFrom(1);
  assert.deepEqual([(await budget()).left, (await budget(next)).left], [700, 700]);
  assert.equal(applyAutoAssign(db, next, "underfunded").assigned, 700);
  assert.deepEqual([(await budget()).left, (await budget(next)).left], [0, 0]);
});

test("money assigned further ahead is not left to assign next month", async () => {
  addAccount("Main", 1000);
  addCategory("Later", 300, monthFrom(2));
  addCategory("Now", 100);
  addCategory("Next", 50, monthFrom(1));
  assert.deepEqual([(await budget()).left, (await budget(monthFrom(1))).left, (await budget(monthFrom(2))).left], [550, 550, 550]);
});

test("a payment to a tracked account still counts after that account is renamed", async () => {
  addAccount("Main", 100);
  addAccount("Fund", 300, 0);
  addCategory("Invest", 300);
  spend(300, "Invest", { payee: "Transfer : Fund" });
  assert.deepEqual(await budget(), { left: 100, available: { Invest: 0 } });
  updateAccount(1, { id: "Fund", name: "Index fund" });
  assert.deepEqual(await budget(), { left: 100, available: { Invest: 0 } });
});

test("a shop whose name begins with Transfer is a purchase", async () => {
  addAccount("Main", 900);
  addCategory("Fees", 100);
  spend(100, "Fees", { payee: "TransferMoney Ltd" });
  assert.deepEqual(await budget(), { left: 900, available: { Fees: 0 } });
  assert.equal(cashFlowForMonth(db, month).expenses, 100);
  assert.deepEqual([isTransfer("TransferMoney Ltd"), isTransfer("Transfer : Main")], [false, true]);
});
