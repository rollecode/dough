import { test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { setHouseholdSetting } from "@/lib/household";
import { createLocalTransaction, updateLocalTransaction } from "@/lib/local-transactions";
import { splitTransaction } from "@/lib/split-transaction";
import { updateAccount } from "@/lib/accounts-write";
import { INTERNAL_TRANSFER_CATEGORY } from "@/lib/transaction-utils";
import { localDateIso } from "@/lib/date-utils";
import { POST } from "@/app/api/synci/sync/route";

process.env.DOUGH_CRON_SECRET = "timer-secret";
const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'b@example.com', 'x')").run();
setHouseholdSetting("synci_api_token", "token");

const mapping: Record<string, string> = {};
let feed: { id: string; account: string; amount: number; date: string; payee: string }[] = [];
let count = 0;

globalThis.fetch = (async () =>
  Response.json({
    data: feed.map((row) => ({
      id: row.id, amount: String(row.amount), value_date: row.date, financial_account_id: row.account, mapped_fields: { payee: row.payee },
    })),
    meta: { last_page: 1 },
  })) as typeof fetch;

function bankAccount(balance: number): string {
  const id = `acc${++count}`;
  db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES (?, ?, 'checking', ?, ?, 1, 0, 'synci')")
    .run(id, `Account ${count}`, balance, balance);
  mapping[`bank_${id}`] = id;
  setHouseholdSetting("synci_account_mapping", JSON.stringify(mapping));
  return id;
}

const bankRow = (account: string, amount: number, date: string, payee: string) => ({ id: String(++count), account: `bank_${account}`, amount, date, payee });
const balance = (id: string) => (db.prepare("SELECT ROUND(balance, 2) AS b FROM ynab_accounts WHERE id = ?").get(id) as { b: number }).b;
const row = (bank: { id: string }) =>
  db.prepare("SELECT payee, category FROM transactions WHERE ynab_id = ?").get(`synci_${bank.id}`) as { payee: string; category: string } | undefined;
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return localDateIso(d);
};

async function sync(...rows: typeof feed): Promise<void> {
  feed = rows;
  const res = await POST(new Request("http://localhost/api/synci/sync", { method: "POST", headers: { "x-cron-secret": "timer-secret" } }));
  assert.equal(res.status, 200);
}

const halves = (a: number, b: number) => [{ category: "Food", amount: a }, { category: "Gifts", amount: b }];

test("a purchase is not taken for a part of a split bank purchase", async () => {
  const account = bankAccount(1000);
  const first = bankRow(account, -40, daysAgo(5), "Shop");
  await sync(first);
  splitTransaction(1, `synci_${first.id}`, halves(25, 15));
  await sync(bankRow(account, -15, daysAgo(3), "Pharmacy"));
  assert.equal(balance(account), 945);
});

test("a hand-entered purchase is recognised whole, split or not", async () => {
  for (const split of [true, false]) {
    const account = bankAccount(1000);
    const made = createLocalTransaction(1, { account_id: account, amount: 50, date: daysAgo(5), payee_name: "Shop" });
    assert.ok("id" in made);
    if (split) splitTransaction(1, made.id, halves(30, 20));
    await sync(bankRow(account, -50, daysAgo(4), "Shop"));
    assert.equal(balance(account), 950);
  }
});

test("one hand-entered purchase stands for one bank row", async () => {
  const account = bankAccount(100);
  createLocalTransaction(1, { account_id: account, amount: 3.5, date: daysAgo(5), payee_name: "Cafe" });
  const rows = [5, 4, 3].map((n) => bankRow(account, -3.5, daysAgo(n), "Cafe"));
  await sync(...rows);
  assert.equal(balance(account), 89.5);
  await sync(...rows);
  assert.equal(balance(account), 89.5);
});

test("a reconciliation covers purchases up to its date only", async () => {
  const before = bankAccount(100);
  updateAccount(1, { id: before, balance: 80 });
  await sync(bankRow(before, -20, daysAgo(1), "Books"));
  assert.equal(balance(before), 80);

  const after = bankAccount(100);
  updateAccount(1, { id: after, balance: 80 });
  db.prepare("UPDATE transactions SET date = ? WHERE account_id = ?").run(daysAgo(2), after);
  await sync(bankRow(after, -20, daysAgo(1), "Books"));
  assert.equal(balance(after), 60);
});

test("a starting balance is never taken for a bank row", async () => {
  const account = bankAccount(20);
  db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, account_id) VALUES (1, 'start_x', ?, 20, 'Starting Balance', '', ?)").run(daysAgo(1), account);
  await sync(bankRow(account, 20, daysAgo(0), "Friend"));
  assert.equal(balance(account), 40);
});
