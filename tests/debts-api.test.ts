import { apiRequest, signIn } from "./web-session";
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { GET as webDebts } from "@/app/api/debts/route";
import { GET as apiDebts } from "@/app/api/v1/debts/route";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'd@example.com', 'x')").run();
const addDebt = (id: string, balance: number) =>
  db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES (?, ?, 'otherDebt', ?, ?, 0, 0, 'manual')").run(id, id, balance, balance);

const readDebts = async (query = "") => (await apiDebts(await apiRequest(`/api/v1/debts${query}`))).json();

before(() => signIn(1));

test("an overpaid loan is no debt", async () => {
  addDebt("Overpaid", 25);
  addDebt("Car", -900);
  const web = await (await webDebts()).json();
  const api = await readDebts();
  const owed = (debts: { name: string; balance: number }[]) => Object.fromEntries(debts.map((d) => [d.name, d.balance]));
  assert.deepEqual(owed(web.debts), { Overpaid: 0, Car: 900 });
  assert.deepEqual(owed(api.debts), { Overpaid: 0, Car: 900 });
  assert.deepEqual([web.totalDebt, api.total_balance], [900, 900]);
});
