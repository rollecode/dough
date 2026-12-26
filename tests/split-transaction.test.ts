import { signIn, jsonRequest } from "./web-session";
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { createLocalTransaction, deleteLocalTransaction } from "@/lib/local-transactions";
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
