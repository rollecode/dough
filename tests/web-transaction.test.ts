import { jsonRequest, signIn } from "./web-session";
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { eventBus } from "@/lib/event-bus";
import { setHouseholdSetting } from "@/lib/household";
import { POST } from "@/app/api/ynab/transaction/route";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'w@example.com', 'x')").run();
setHouseholdSetting("linked_payments_since", "2000-01-01");
const account = db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES (?, ?, ?, ?, ?, 1, 0, 'manual')");
account.run("chk", "Checking", "checking", 500, 500);
account.run("loan", "Loan", "otherDebt", -1000, -1000);
db.prepare("INSERT INTO categories (name, group_name, debt_account_id) VALUES ('Loan payment', 'Debts', 'loan')").run();
const bill = db.prepare("INSERT INTO recurring_bills (user_id, name, amount, due_day) VALUES (1, 'Loan', 100, 10)").run().lastInsertRowid;
db.prepare("INSERT INTO payee_matches (source_type, source_id, payee_pattern) VALUES ('bill', ?, 'Lender')").run(bill);
const balance = (id: string) => db.prepare("SELECT balance FROM ynab_accounts WHERE id = ?").pluck().get(id);

before(() => signIn(1));

test("a purchase entered on the web lowers the loan and marks its bill paid", async () => {
  const body = { account_id: "chk", amount: "100", payee_name: "Lender", category: "Loan payment", date: "2026-10-10" };
  const res = await POST(jsonRequest("POST", body));
  assert.equal(res.status, 200);
  assert.deepEqual([balance("chk"), balance("loan")], [400, -900]);
  assert.ok(db.prepare("SELECT 1 FROM monthly_matches WHERE source_id = ? AND month = '2026-10'").get(bill));
});

test("a purchase entered on the web is announced under the name the pages listen for", async () => {
  const seen: unknown[] = [];
  const stop = eventBus.subscribe((e) => seen.push(e.data));
  await POST(jsonRequest("POST", { account_id: "chk", amount: "5", payee_name: "Shop", category: "Food" }));
  stop();
  assert.deepEqual(seen, [{ source: "transaction-added", userId: 1 }]);
});

test("a purchase on an unknown account is refused", async () => {
  const res = await POST(jsonRequest("POST", { account_id: "nope", amount: "5", payee_name: "Shop", category: "Food" }));
  assert.equal(res.status, 400);
  assert.equal(db.prepare("SELECT COUNT(*) FROM transactions WHERE account_id = 'nope'").pluck().get(), 0);
});
