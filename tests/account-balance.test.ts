import { jsonRequest, signIn } from "./web-session";
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { parseAmount } from "@/lib/parse-amount";
import { PUT } from "@/app/api/accounts/route";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'a@example.com', 'x')").run();
db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES ('chk', 'Checking', 'checking', 500, 500, 1, 0, 'manual')").run();

before(() => signIn(1));

test("a typed amount is read whole or not at all", () => {
  assert.equal(parseAmount("1 234,50"), 1234.5);
  assert.equal(parseAmount("1\u00a0234.50 €"), 1234.5);
  assert.equal(parseAmount("−12"), -12);
  assert.equal(parseAmount("0"), 0);
  for (const text of ["", " ", "abc", "1.234,50", "12x", "-"]) {
    assert.equal(parseAmount(text), undefined, text);
  }
});

test("a balance that is no number is refused and nothing changes", async () => {
  for (const balance of ["", "abc", null]) {
    const res = await PUT(jsonRequest("PUT", { id: "chk", name: "Renamed", balance }));
    assert.equal(res.status, 400);
  }
  assert.deepEqual({ ...(db.prepare("SELECT name, balance FROM ynab_accounts WHERE id = 'chk'").get() as object) }, { name: "Checking", balance: 500 });
  assert.equal((await PUT(jsonRequest("PUT", { id: "chk", balance: 480 }))).status, 200);
  assert.equal(db.prepare("SELECT balance FROM ynab_accounts WHERE id = 'chk'").pluck().get(), 480);
});
