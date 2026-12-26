import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { availableForCategory } from "@/lib/budget-math";
import { deleteCategory } from "@/lib/categories-write";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'c@example.com', 'x')").run();
const anchor = (id: number, month: string, balance: number) =>
  db.prepare("INSERT INTO category_opening_balances (category_id, anchor_month, balance) VALUES (?, ?, ?)").run(id, month, balance);
const anchors = () => db.prepare("SELECT category_id, anchor_month, balance FROM category_opening_balances").raw().all();

beforeEach(() => {
  db.exec("DELETE FROM category_opening_balances; DELETE FROM monthly_category_budgets; DELETE FROM transactions; DELETE FROM categories");
  db.exec("INSERT INTO categories (id, name) VALUES (1, 'Old'), (2, 'Kept')");
  db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category) VALUES (1, 'local_1', '2026-03-02', -10, 'Shop', 'Old')").run();
});

test("a category deleted into another brings its opening balance along", () => {
  anchor(1, "2026-02", 500);
  deleteCategory({ id: 1, reassign_to: 2 });
  assert.deepEqual(anchors(), [[2, "2026-02", 500]]);
});

test("two opening balances add up", () => {
  anchor(1, "2026-01", 500);
  anchor(2, "2026-02", 20);
  deleteCategory({ id: 1, reassign_to: 2 });
  assert.deepEqual(anchors(), [[2, "2026-02", 520]]);
});

test("the target keeps what it had before the moved opening balance", () => {
  db.exec("INSERT INTO monthly_category_budgets (month, category_id, budgeted) VALUES ('2026-01', 2, 30)");
  anchor(1, "2026-02", 500);
  deleteCategory({ id: 1, reassign_to: 2 });
  assert.equal(availableForCategory(db, 2, "Kept", "2026-02"), 530);
});
