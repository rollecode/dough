import { apiRequest, jsonRequest, signIn } from "./web-session";
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { GET as webDebts, PUT as saveDebt } from "@/app/api/debts/route";
import { GET as apiDebts } from "@/app/api/v1/debts/route";
import { GET as apiNetWorth } from "@/app/api/v1/net-worth/route";
import { localDateIso } from "@/lib/date-utils";
import { createAccount } from "@/lib/accounts-write";
import { debtEdits } from "@/lib/debt-edits";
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

test("no debt-free month at today's payments while a debt has none", async () => {
  addDebt("Sofa", -1000);
  const setPayment = db.prepare("INSERT INTO debt_overrides (ynab_account_id, minimum_payment) VALUES (?, 100)");
  const months = async () => (await readDebts()).months_to_debt_free_at_minimums;
  setPayment.run("Car");
  assert.equal(await months(), null);
  setPayment.run("Sofa");
  assert.equal(await months(), 10);
  db.prepare("DELETE FROM ynab_accounts WHERE id = 'Sofa'").run();
  db.prepare("DELETE FROM debt_overrides").run();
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

test("interest on a debt does not hide a payment known only from its category", async () => {
  const date = localDateIso();
  addDebt("Bike", -500);
  addDebt("Card", -400);
  db.prepare("INSERT INTO categories (name) VALUES ('Bike')").run();
  const add = db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, account_id) VALUES (1, ?, ?, ?, 'Lender', ?, ?)");
  add.run("bike-payment", date, -80, "Bike", "Bank");
  add.run("bike-interest", date, -5, "", "Bike");
  add.run("card-payment", date, 60, "", "Card");
  add.run("card-interest", date, -5, "", "Card");
  const web = await (await webDebts()).json();
  const api = await readDebts();
  const paid = (debts: { name: string }[], key: string) =>
    ["Bike", "Card"].map((name) => (debts.find((d) => d.name === name) as Record<string, unknown> | undefined)?.[key]);
  assert.deepEqual(paid(web.debts, "monthlyPayment"), [80, 60]);
  assert.deepEqual(paid(api.debts, "paid_this_month"), [80, 60]);
});

test("a debt opened this month does not count its category's earlier spending as paid", async () => {
  const { id } = createAccount(1, { name: "Van", type: "otherDebt", balance: -5000 }) as { id: string };
  db.prepare("INSERT INTO categories (name, debt_account_id) VALUES ('Pets', ?)").run(id);
  db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, account_id) VALUES (1, 'pets', ?, -64, 'Shop', 'Pets', 'Bank')").run(localDateIso());
  const web = await (await webDebts()).json();
  const api = await readDebts();
  assert.equal(web.debts.find((d: { id: string }) => d.id === id).monthlyPayment, 0);
  assert.equal(api.debts.find((d: { ynab_account_id: string }) => d.ynab_account_id === id).paid_this_month, 0);
});

test("saving another field keeps the payment following the budget", async () => {
  addDebt("Roof", -3000);
  const category = db.prepare("INSERT INTO categories (name, debt_account_id) VALUES ('Roof loan', 'Roof')").run().lastInsertRowid;
  const budget = (amount: number) =>
    db.prepare("INSERT OR REPLACE INTO monthly_category_budgets (category_id, month, budgeted) VALUES (?, ?, ?)").run(category, localDateIso().slice(0, 7), amount);
  const roof = async () => (await (await webDebts()).json()).debts.find((d: { id: string }) => d.id === "Roof");
  const type = async (field: string, value: number) =>
    saveDebt(jsonRequest("PUT", debtEdits({ ...(await roof()), [field]: value, edited: [field] })));

  budget(130);
  await type("dueDay", 12);
  budget(222);
  assert.deepEqual([(await roof()).dueDay, (await roof()).minimumPayment], [12, 222]);

  await type("minimumPayment", 150);
  await type("interestRate", 4);
  assert.deepEqual([(await roof()).minimumPayment, (await roof()).interestRate, (await roof()).dueDay], [150, 4, 12]);

  await type("minimumPayment", 0);
  assert.equal((await roof()).minimumPayment, 222);
});
