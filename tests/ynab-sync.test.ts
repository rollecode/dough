import { signIn } from "./web-session";
import { before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { setHouseholdSetting } from "@/lib/household";
import { localDateIso } from "@/lib/date-utils";
import { splitTransaction } from "@/lib/split-transaction";
import { POST } from "@/app/api/ynab/sync/route";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'b@example.com', 'x')").run();
setHouseholdSetting("ynab_access_token", "token");
setHouseholdSetting("ynab_budget_id", "budget");

const today = localDateIso();
const thisMonth = today.slice(0, 7);
const back = new Date();
back.setDate(0);
const lastMonth = localDateIso(back).slice(0, 7);

type Category = { id: string; name: string; category_group_name: string; budgeted: number; activity: number; balance: number };
type Month = { income: number; activity: number; age_of_money: number; categories: Category[] };
type Transaction = { id: string; date: string; amount: number; payee_name: string; category_name: string; account_id: string; cleared: string; approved: boolean };

const month = (over: Partial<Month> = {}): Month => ({ income: 0, activity: 0, age_of_money: 5, categories: [], ...over });
const category = (name: string, budgeted: number, activity = 0): Category =>
  ({ id: name, name, category_group_name: "Group", budgeted: budgeted * 1000, activity: activity * 1000, balance: 0 });
const transaction = (id: string, date: string, amount: number): Transaction =>
  ({ id, date, amount: amount * 1000, payee_name: "Shop", category_name: "Food", account_id: "a1", cleared: "cleared", approved: true });

let transactions: Transaction[] = [];
let months: Record<string, Month> = {};

globalThis.fetch = (async (url: string) => {
  const path = new URL(url).pathname;
  const data = path.endsWith("/accounts")
    ? { accounts: [{ id: "a1", name: "Main", type: "checking", cleared_balance: 100000, uncleared_balance: 0, on_budget: true }] }
    : path.endsWith("/categories") ? { category_groups: [] }
    : path.endsWith("/months") ? { months: Object.keys(months).map((m) => ({ month: `${m}-01` })) }
    : path.includes("/months/") ? { month: months[path.slice(-10, -3)] }
    : { transactions: transactions.filter((t) => t.date >= new URL(url).searchParams.get("since_date")!) };
  return Response.json({ data });
}) as typeof fetch;

async function sync(): Promise<void> {
  const res = await POST(new Request("http://localhost/api/ynab/sync", { method: "POST" }));
  assert.equal(res.status, 200);
}
const ids = () => db.prepare("SELECT ynab_id FROM transactions ORDER BY ynab_id").pluck().all();

before(() => signIn(1));
beforeEach(() => {
  db.prepare("DELETE FROM transactions").run();
  transactions = [];
  months = { [lastMonth]: month(), [thisMonth]: month() };
});

test("the sync keeps the rows Dough made itself", async () => {
  const insert = db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, account_id) VALUES (1, ?, ?, -5, 'Kiosk', 'Food', 'a1')");
  const own = ["link_x_a1", "local_x", "recon_x", "start_x", "synci_x"];
  for (const id of [...own, "gone"]) {
    insert.run(id, today);
  }
  transactions = [transaction("kept", today, -10)];
  await sync();
  assert.deepEqual(ids(), ["kept", ...own]);
});

test("a purchase deleted in YNAB goes with its parts, also from last month", async () => {
  transactions = [transaction("old", `${lastMonth}-05`, -40), transaction("kept", `${lastMonth}-06`, -10)];
  await sync();
  splitTransaction(1, "old", [{ category: "Food", amount: 25 }, { category: "Gifts", amount: 15 }]);
  splitTransaction(1, "kept", [{ category: "Food", amount: 6 }, { category: "Gifts", amount: 4 }]);
  const paid = db.prepare("INSERT INTO monthly_matches (source_type, source_id, month, ynab_transaction_id, amount) VALUES ('bill', 1, ?, ?, 40)");
  paid.run(lastMonth, "old");
  paid.run(lastMonth, "kept");
  transactions.shift();
  await sync();
  assert.deepEqual(db.prepare("SELECT ynab_transaction_id FROM monthly_matches").pluck().all(), ["kept"]);
  assert.deepEqual(ids(), ["kept", "split_kept_1"]);
});

test("an assignment taken back to 0 in YNAB goes to 0 here too", async () => {
  db.prepare("INSERT OR IGNORE INTO categories (name, group_name) VALUES ('Trips', 'Group'), ('Idle', 'Group')").run();
  const assigned = () => db.prepare("SELECT c.name, b.budgeted FROM monthly_category_budgets b JOIN categories c ON c.id = b.category_id WHERE c.name IN ('Trips', 'Idle')").raw().all();
  months[thisMonth] = month({ categories: [category("Trips", 80), category("Idle", 0)] });
  await sync();
  assert.deepEqual(assigned(), [["Trips", 80]]);
  months[thisMonth] = month({ categories: [category("Trips", 0), category("Idle", 0)] });
  await sync();
  assert.deepEqual(assigned(), [["Trips", 0]]);
});

test("a month last synced while it was running is fetched again once it has ended", async () => {
  const income = () => [
    db.prepare("SELECT income FROM ynab_month_budget WHERE month = ?").pluck().get(lastMonth),
    db.prepare("SELECT income FROM monthly_snapshots WHERE month = ?").pluck().get(lastMonth),
  ];
  const setIncome = (euros: number) => { months[lastMonth] = month({ income: euros * 1000, categories: [category("Rent", 10, -10)] }); };
  setIncome(500);
  db.prepare("DELETE FROM monthly_snapshots").run();
  db.prepare("DELETE FROM ynab_month_budget").run();
  await sync();
  db.prepare("UPDATE ynab_month_budget SET updated_at = ? WHERE month = ?").run(`${lastMonth}-10 05:00:00`, lastMonth);
  db.prepare("UPDATE monthly_snapshots SET saving_goal = 15 WHERE month = ?").run(lastMonth);
  setIncome(2500);
  await sync();
  assert.deepEqual(income(), [2500, 2500]);
  assert.equal(db.prepare("SELECT saving_goal FROM monthly_snapshots WHERE month = ?").pluck().get(lastMonth), 15);
  setIncome(1);
  await sync();
  assert.deepEqual(income(), [2500, 2500]);
});

test("a sync saves the day's net worth from the balances it brought", async () => {
  db.prepare("DELETE FROM net_worth_snapshots").run();
  db.prepare("UPDATE ynab_accounts SET balance = 1").run();
  await sync();
  assert.equal(db.prepare("SELECT net_worth FROM net_worth_snapshots WHERE date = ?").pluck().get(today), 100);
});
