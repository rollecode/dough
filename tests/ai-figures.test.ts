import { signIn } from "./web-session";
import { beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { getDb } from "@/lib/db";
import { respondToChat } from "@/lib/ai/chat-respond";
import { GET as summary } from "@/app/api/summary/route";

// A stand-in for the Claude CLI that keeps the prompt it was given.
const dir = mkdtempSync(join(tmpdir(), "fake-claude-"));
writeFileSync(join(dir, "claude"), `#!/bin/sh\ncat > "${dir}/prompt"\nprintf ok\n`);
chmodSync(join(dir, "claude"), 0o755);
process.env.CLAUDE_PATH = join(dir, "claude");
const figure = (label: string) => Number(readFileSync(join(dir, "prompt"), "utf8").match(new RegExp(`${label}[^\\n]*?(-?[\\d.]+) euros`))?.[1]);

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'f@example.com', 'x')").run();
const set = (key: string, value: string) =>
  db.prepare("INSERT OR REPLACE INTO household_settings (key, value) VALUES (?, ?)").run(key, value);
const addBank = (balance: number) =>
  db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES ('Bank', 'Bank', 'checking', ?, ?, 1, 0, 'manual')").run(balance, balance);
const addIncome = (amount: number, day: number) =>
  Number(db.prepare("INSERT INTO income_sources (user_id, name, amount, expected_day) VALUES (1, 'Pay', ?, ?)").run(amount, day).lastInsertRowid);
const addBill = (amount: number, day: number, mustPay = 0) =>
  db.prepare("INSERT INTO recurring_bills (user_id, name, amount, due_day, is_priority) VALUES (1, 'Bill', ?, ?, ?)").run(amount, day, mustPay);
const spend = (date: string, amount: number) =>
  db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, account_id) VALUES (1, 'shop', ?, ?, 'Shop', 'Food', 'Bank')").run(date, amount);

const at = async (date: string) => {
  mock.timers.enable({ apis: ["Date"], now: new Date(`${date}T12:00:00`) });
  await signIn(1);
};
const askSummary = async () => {
  await summary(new Request("http://localhost/api/summary?refresh=1"));
  return { budget: figure("Daily budget"), coming: figure("Income still coming"), monthEnd: figure("PROJECTED MONTH-END BALANCE") };
};

beforeEach(() => {
  mock.timers.reset();
  for (const table of ["ynab_accounts", "income_sources", "income_manual_status", "transactions", "recurring_bills", "subscriptions", "bill_manual_status", "debt_overrides", "household_settings"]) {
    db.prepare(`DELETE FROM ${table}`).run();
  }
  set("budget_include_bills", "1");
});

test("the summary does not count received pay as still coming", async () => {
  await at("2027-03-15");
  addBank(2400);
  const pay = addIncome(2000, 16);
  addIncome(1500, 28);
  addBill(700, 18);
  db.prepare("INSERT INTO income_manual_status (income_id, month, is_received) VALUES (?, '2027-03', 1)").run(pay);
  assert.deepEqual(await askSummary(), { budget: 121.43, coming: 1500, monthEnd: 3200 });
});

test("the summary's budget without bills keeps only the must-pay ones", async () => {
  set("budget_include_bills", "0");
  addBank(1400);
  addBill(700, 15, 1);
  await at("2027-03-05");
  assert.equal((await askSummary()).budget, 50);
  mock.timers.reset();
  await at("2027-03-25");
  addIncome(2000, 15);
  db.prepare("UPDATE recurring_bills SET is_priority = 0, due_day = 3").run();
  assert.equal((await askSummary()).budget, 100);
});

test("the summary's budget without bills keeps a must-pay subscription", async () => {
  await at("2027-03-05");
  set("budget_include_bills", "0");
  addBank(1400);
  db.prepare("INSERT INTO subscriptions (name, amount, due_day, is_priority) VALUES ('Phone', 140, 10, 1)").run();
  assert.equal((await askSummary()).budget, 90);
});

test("the summary's daily budget starts from the morning's balance", async () => {
  await at("2027-03-05");
  addBank(1350);
  addIncome(2000, 28);
  spend("2027-03-05", -50);
  assert.equal((await askSummary()).budget, 100);
});

const askDougie = async () => {
  await respondToChat({ id: 1 }, { messages: [{ role: "user", content: "hi" }] });
  return { budget: figure("DAILY BUDGET"), left: figure("Remaining today"), tomorrow: figure("Tomorrow's budget") };
};

test("Dougie's figures are the dashboard's", async () => {
  await at("2027-03-05");
  addBank(1350);
  addIncome(2000, 28);
  spend("2027-03-05", -50);
  assert.deepEqual(await askDougie(), { budget: 100, left: 50, tomorrow: 96.43 });
});

test("Dougie counts the pay arriving tomorrow and a subscription marked paid", async () => {
  await at("2027-03-15");
  addBank(60);
  addIncome(2000, 16);
  const sub = Number(db.prepare("INSERT INTO subscriptions (name, amount, due_day) VALUES ('Phone', 30, 20)").run().lastInsertRowid);
  db.prepare("INSERT INTO bill_manual_status (bill_id, month, is_paid) VALUES (?, '2027-03', 1)").run(sub + 10000);
  assert.equal((await askDougie()).tomorrow, 147.14);
  assert.equal(figure("Total unpaid obligations"), 0);
});

test("Dougie is not told that received pay is still to arrive", async () => {
  await at("2027-03-15");
  addBank(2400);
  const pay = addIncome(2000, 16);
  db.prepare("INSERT INTO income_manual_status (income_id, month, is_received) VALUES (?, '2027-03', 1)").run(pay);
  await askDougie();
  assert.match(readFileSync(join(dir, "prompt"), "utf8"), /MONEY TIMELINE.*No more income this month/);
});
