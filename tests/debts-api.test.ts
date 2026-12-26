import { apiRequest, signIn } from "./web-session";
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { GET as webDebts } from "@/app/api/debts/route";
import { GET as apiDebts } from "@/app/api/v1/debts/route";
import { GET as apiNetWorth } from "@/app/api/v1/net-worth/route";
import { localDateIso } from "@/lib/date-utils";
import { reorderDebts } from "@/lib/debts-write";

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

test("a debt its payments never clear has no debt-free month", async () => {
  const id = "Endless";
  addDebt(id, -10000);
  db.prepare("INSERT INTO debt_overrides (ynab_account_id, interest_rate, minimum_payment) VALUES (?, 20, 100)").run(id);
  const api = await readDebts();
  assert.deepEqual([api.months_to_debt_free, api.months_to_debt_free_at_minimums], [null, null]);
  db.prepare("DELETE FROM ynab_accounts WHERE id = ?").run(id);
});

test("reordering the debts keeps a payment that comes from the budget", async () => {
  const month = localDateIso().slice(0, 7);
  addDebt("Boat", -3000);
  const category = db.prepare("INSERT INTO categories (name, debt_account_id) VALUES ('Boat loan', 'Boat')").run().lastInsertRowid;
  db.prepare("INSERT INTO monthly_category_budgets (category_id, month, budgeted) VALUES (?, ?, 300)").run(category, month);
  const payments = async () => {
    const web = await (await webDebts()).json();
    const api = await readDebts();
    const net = await (await apiNetWorth(await apiRequest("/api/v1/net-worth"))).json();
    return [
      web.debts.find((d: { name: string }) => d.name === "Boat").minimumPayment,
      api.debts.find((d: { name: string }) => d.name === "Boat").minimum_payment,
      net.projection.timeline[1].netWorth,
    ];
  };
  const before = await payments();
  assert.deepEqual(before, [300, 300, 325]);
  reorderDebts(["Boat", "Car", "Overpaid"]);
  assert.deepEqual(await payments(), before);
});
