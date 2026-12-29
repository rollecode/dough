import { test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { createCategory, updateCategory, deleteCategory } from "@/lib/categories-write";
import { createBill } from "@/lib/bills-write";

function userId(): number {
  const db = getDb();
  const row = db.prepare("SELECT id FROM users WHERE email = 'bills@example.com'").get() as { id: number } | undefined;
  if (row) return row.id;
  return Number(db.prepare("INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)").run("bills@example.com", "x", "Bills").lastInsertRowid);
}

function billCategory(id: number): string {
  return (getDb().prepare("SELECT category FROM recurring_bills WHERE id = ?").get(id) as { category: string }).category;
}

function newCategory(name: string): number {
  const r = createCategory({ name });
  assert.ok("id" in r);
  return r.id;
}

test("renaming a category moves its bills to the new name", () => {
  const id = newCategory("Utilities");
  const bill = createBill(userId(), { name: "Power", amount: 40, due_day: 5, category: "Utilities" });
  const other = createBill(userId(), { name: "Gym", amount: 30, due_day: 7, category: "Sports" });
  assert.ok("id" in bill && "id" in other);
  updateCategory({ id, name: "Home bills" });
  assert.equal(billCategory(bill.id), "Home bills");
  assert.equal(billCategory(other.id), "Sports");
});

test("deleting a category with a reassign target moves its bills too", () => {
  const from = newCategory("Phone");
  const to = newCategory("Subscriptions");
  getDb().prepare("INSERT INTO transactions (user_id, date, amount, payee, category) VALUES (?, '2026-01-05', -20, 'Carrier', 'Phone')").run(userId());
  const bill = createBill(userId(), { name: "Carrier", amount: 20, due_day: 5, category: "Phone" });
  assert.ok("id" in bill);
  const r = deleteCategory({ id: from, reassign_to: to });
  assert.ok("found" in r && r.found);
  assert.equal(billCategory(bill.id), "Subscriptions");
});

test("deleting an empty category into another moves its bills", () => {
  const from = newCategory("Streaming");
  const to = newCategory("Entertainment");
  const bill = createBill(userId(), { name: "Video service", amount: 12, due_day: 3, category: "Streaming" });
  assert.ok("id" in bill);
  const r = deleteCategory({ id: from, reassign_to: to });
  assert.ok("found" in r && r.found);
  assert.equal(billCategory(bill.id), "Entertainment");
});

test("deleting an empty category without a target still works", () => {
  const id = newCategory("Unused");
  const r = deleteCategory({ id });
  assert.ok("found" in r && r.found);
});

test("deleting an empty category into another leaves the target's budget alone", () => {
  const from = newCategory("Old hobby");
  const to = newCategory("New hobby");
  const budget = getDb().prepare("INSERT INTO monthly_category_budgets (month, category_id, budgeted) VALUES ('2026-01', ?, ?)");
  budget.run(from, 10);
  budget.run(to, 25);
  deleteCategory({ id: from, reassign_to: to });
  const rows = getDb().prepare("SELECT budgeted FROM monthly_category_budgets WHERE category_id = ?").all(to);
  assert.deepEqual(rows, [{ budgeted: 25 }]);
});

test("a missing reassign target leaves an empty category in place", () => {
  const id = newCategory("Kept");
  const r = deleteCategory({ id, reassign_to: 999999 });
  assert.ok("error" in r && r.code === 404);
  assert.ok(getDb().prepare("SELECT 1 FROM categories WHERE id = ?").get(id));
});
