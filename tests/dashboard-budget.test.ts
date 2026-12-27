import { beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { dashboardFor } from "@/lib/dashboard-for";
import { monthCommitments } from "@/lib/commitments";
import { createAccount } from "@/lib/accounts-write";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'b@example.com', 'x')").run();

const at = (date: string) => mock.timers.enable({ apis: ["Date"], now: new Date(`${date}T12:00:00`) });
const set = (key: string, value: string) =>
  db.prepare("INSERT OR REPLACE INTO household_settings (key, value) VALUES (?, ?)").run(key, value);
const addAccount = (id: string, type: string, balance: number) =>
  db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES (?, ?, ?, ?, ?, 1, 0, 'manual')").run(id, id, type, balance, balance);
const addIncome = (amount: number, day: number) =>
  db.prepare("INSERT INTO income_sources (user_id, name, amount, expected_day) VALUES (1, 'Pay', ?, ?)").run(amount, day);
const addDebt = (balance: number, payment: number, day: number) => {
  addAccount("Loan", "otherDebt", balance);
  db.prepare("INSERT INTO debt_overrides (ynab_account_id, minimum_payment, due_day) VALUES ('Loan', ?, ?)").run(payment, day);
};
const spend = (id: string, date: string, amount: number, account: string, payee = "Shop") =>
  db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, account_id) VALUES (1, ?, ?, ?, ?, 'Food', ?)").run(id, date, amount, payee, account);
const today = () => dashboardFor(1).daily_budget.amount;

beforeEach(() => {
  mock.timers.reset();
  for (const table of ["ynab_accounts", "income_sources", "debt_overrides", "investment_overrides", "transactions", "categories", "recurring_bills", "subscriptions", "daily_budget_history", "household_settings"]) {
    db.prepare(`DELETE FROM ${table}`).run();
  }
  set("budget_include_bills", "1");
});

test("a loan payment already made this month is not reserved again", () => {
  at("2027-03-05");
  addIncome(2000, 28);
  addDebt(-900, 280, 15);
  addAccount("Bank", "checking", 1400);
  assert.equal(today(), 80);
  spend("pay", "2027-03-04", 280, "Loan", "Transfer : Bank");
  db.prepare("UPDATE ynab_accounts SET balance = 1120 WHERE id = 'Bank'").run();
  assert.equal(today(), 80);
});

test("a part payment leaves the rest of the loan payment reserved", () => {
  at("2027-03-05");
  addIncome(2000, 28);
  addDebt(-900, 280, 15);
  addAccount("Bank", "checking", 1260);
  spend("part", "2027-03-04", 140, "Loan", "Transfer : Bank");
  assert.equal(today(), 80);
});

test("interest charged on the loan does not hide a payment known only from its category", () => {
  at("2027-03-05");
  addIncome(2000, 28);
  addDebt(-900, 280, 15);
  addAccount("Bank", "checking", 1120);
  db.prepare("INSERT INTO categories (name) VALUES ('Loan')").run();
  spend("pay", "2027-03-04", -280, "Bank", "Lender");
  db.prepare("UPDATE transactions SET category = 'Loan' WHERE ynab_id = 'pay'").run();
  assert.equal(monthCommitments(db, "2027-03").debts[0].left, 0);
  spend("interest", "2027-03-04", -5, "Loan", "Interest");
  assert.equal(monthCommitments(db, "2027-03").debts[0].left, 0);
  assert.equal(today(), 80);
});

test("spending from before a loan was opened is no payment on it", () => {
  at("2027-03-05");
  addAccount("Bank", "checking", 1400);
  spend("before", "2027-03-02", -64, "Bank");
  const loan = createAccount(1, { name: "Car", type: "otherDebt", balance: -5000 }) as { id: string };
  db.prepare("INSERT INTO debt_overrides (ynab_account_id, minimum_payment) VALUES (?, 200)").run(loan.id);
  db.prepare("INSERT INTO categories (name, debt_account_id) VALUES ('Food', ?)").run(loan.id);
  assert.equal(monthCommitments(db, "2027-03").debts[0].left, 200);
  spend("paid", "2027-03-06", 50, loan.id, "Transfer : Bank");
  assert.equal(monthCommitments(db, "2027-03").debts[0].left, 150);
});

test("a paid-off loan reserves nothing", () => {
  at("2027-03-05");
  addIncome(2000, 28);
  addDebt(0, 280, 15);
  addAccount("Bank", "checking", 1400);
  assert.equal(today(), 100);
});

test("a closed investment account adds no monthly contribution", () => {
  at("2027-03-05");
  addAccount("Fund", "otherAsset", 0);
  db.prepare("INSERT INTO investment_overrides (ynab_account_id, monthly_contribution) VALUES ('Fund', 100)").run();
  assert.equal(monthCommitments(db, "2027-03").investmentMonthly, 100);
  db.prepare("UPDATE ynab_accounts SET closed = 1 WHERE id = 'Fund'").run();
  assert.equal(monthCommitments(db, "2027-03").investmentMonthly, 0);
});

test("a loan due on the last day of the month is reserved once, as with day 31", () => {
  addAccount("Bank", "checking", 1400);
  addDebt(-9000, 200, 0);
  at("2026-12-20");
  assert.equal(today(), 85.71);
  mock.timers.reset();
  at("2026-12-31");
  assert.equal(today(), 100);
});

test("next month's reserved saving stays out of the budget for the whole payday", () => {
  at("2027-03-31");
  set("reserve_next_month_saving", "1");
  set("saving_rate", "620");
  addIncome(3000, 31);
  addAccount("Bank", "checking", 3000);
  assert.equal(today(), 170);
  assert.equal(db.prepare("SELECT value FROM household_settings WHERE key = 'last_reservation_month'").pluck().get(), "2027-04");
  assert.equal(today(), 170);
});

test("a payday before the month's last day gives the same budget on every load", () => {
  at("2027-01-29");
  set("reserve_next_month_saving", "1");
  set("saving_rate", "620");
  addIncome(3000, 29);
  addAccount("Bank", "checking", 3000);
  for (const reserved of ["2027-01", ""]) {
    set("last_reservation_month", reserved);
    assert.deepEqual([today(), today()], [170, 170]);
  }
});

test("tomorrow's budget counts the pay arriving tomorrow, also over a month's end", () => {
  addAccount("Bank", "checking", 60);
  addIncome(2000, 16);
  at("2027-03-15");
  assert.equal(dashboardFor(1).daily_budget.tomorrow, 147.14);
  mock.timers.reset();
  at("2027-03-31");
  db.prepare("UPDATE income_sources SET expected_day = 1").run();
  assert.equal(dashboardFor(1).daily_budget.tomorrow, 147.14);
});

test("on a month's last day tomorrow's budget reserves next month's bills once", () => {
  at("2027-03-31");
  addAccount("Bank", "checking", 1400);
  db.prepare("INSERT INTO recurring_bills (user_id, name, amount, due_day) VALUES (1, 'Rent', 700, 5)").run();
  assert.equal(dashboardFor(1).daily_budget.tomorrow, 50);
});

test("a must-pay subscription is reserved also when bills are left out", () => {
  at("2027-03-05");
  set("budget_include_bills", "0");
  addAccount("Bank", "checking", 1400);
  db.prepare("INSERT INTO subscriptions (name, amount, due_day, is_priority) VALUES ('Phone', 140, 10, 1)").run();
  assert.equal(today(), 90);
});
