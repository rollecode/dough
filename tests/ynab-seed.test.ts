import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import path from "node:path";
import { getDb, runWithHousehold } from "@/lib/db";
import { createCategory, deleteCategory, updateCategory } from "@/lib/categories-write";

const folder = path.dirname(process.env.DOUGH_DB_PATH!);
let file = "";
let starts = 0;

// The app starting again on the same file: a new connection through the same setup.
function start<T>(use: () => T): T {
  const link = `${folder}/${"./".repeat(++starts)}${path.basename(file)}`;
  return runWithHousehold({ id: `h${starts}`, dbPath: link }, use);
}
const budgets = () => start(() => getDb().prepare("SELECT c.name, b.month, b.budgeted FROM monthly_category_budgets b JOIN categories c ON c.id = b.category_id ORDER BY 1, 2").raw().all());
const anchors = () => start(() => getDb().prepare("SELECT c.name, o.balance FROM category_opening_balances o JOIN categories c ON c.id = o.category_id").raw().all());

beforeEach(() => {
  file = path.join(folder, `seed-${starts}.db`);
  runWithHousehold({ id: "first", dbPath: file }, () => getDb());
  const db = new Database(file);
  db.prepare("INSERT INTO ynab_categories (name, group_name, month, budgeted, activity, balance) VALUES ('Food', 'Home', '2026-01', 300, 0, 350)").run();
  db.close();
});

test("the first start with YNAB figures brings them in", () => {
  assert.deepEqual([budgets(), anchors()], [[["Food", "2026-01", 300]], [["Food", 50]]]);
});

test("a later start gives old YNAB figures to no new category of the same name", () => {
  budgets();
  start(() => updateCategory({ id: 1, name: "Groceries" }));
  const food = start(() => createCategory({ name: "Food" }));
  assert.deepEqual([budgets(), anchors()], [[["Groceries", "2026-01", 300]], [["Groceries", 50]]]);
  start(() => deleteCategory({ id: (food as { id: number }).id }));
  start(() => createCategory({ name: "Food" }));
  assert.deepEqual(budgets(), [["Groceries", "2026-01", 300]]);
});
