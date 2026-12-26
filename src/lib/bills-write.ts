import { getDb } from "./db";
import { eventBus } from "./event-bus";
import { BILL_INTERVALS } from "./bills";

// Bill write logic, shared by the session-authed /api/bills route and the key-authed /api/v1/bills
// routes so both create/edit/delete bills identically. Server-only (imports getDb); kept out of
// src/lib/bills.ts because that module's cadence helpers are imported by client components.

function currentMonth(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
}
function normCadence(v: unknown): "monthly" | "yearly" {
  return v === "yearly" ? "yearly" : "monthly";
}
export function clampMonth(v: unknown): number {
  return Math.min(12, Math.max(1, parseInt(String(v), 10) || 1));
}
// The month a payment that is not monthly falls in: the one given, else the one it has, else this month.
export function anchorMonth(interval: number, given: unknown, stored?: number | null): number | null {
  if (interval === 1) return null;
  return clampMonth(given ?? stored ?? new Date().getMonth() + 1);
}
export function clampInterval(v: unknown): number {
  const n = parseInt(String(v), 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(120, n) : 1;
}
// Refuses a new interval that is not one of BILL_INTERVALS; a row that already has one keeps it.
export function intervalError(given: unknown, stored?: number | null): string | null {
  if (given === undefined) return null;
  const interval = clampInterval(given);
  if (BILL_INTERVALS.includes(interval) || interval === stored) return null;
  return `interval_months must be one of ${BILL_INTERVALS.join(", ")}`;
}
// Interval in months from either the new interval_months or the legacy cadence flag.
function resolveInterval(p: { interval_months?: number; cadence?: string }): number {
  if (p.interval_months !== undefined) return clampInterval(p.interval_months);
  return normCadence(p.cadence) === "yearly" ? 12 : 1;
}
function toAmount(v: unknown): number {
  return parseFloat(String(v).replace(",", "."));
}

export interface BillCreate {
  name: string;
  amount: number | string;
  due_day: number;
  category?: string;
  cadence?: string;
  due_month?: number;
  interval_months?: number;
}

export function createBill(userId: number, p: BillCreate): { id: number } | { error: string } {
  if (!p.name || p.amount === undefined || p.amount === null || p.amount === "" || !p.due_day) {
    return { error: "name, amount and due_day required" };
  }
  const refused = intervalError(p.interval_months);
  if (refused) return { error: refused };
  const interval = resolveInterval(p);
  const cadence = interval === 12 ? "yearly" : "monthly";
  const dueMonth = anchorMonth(interval, p.due_month);
  const db = getDb();
  const r = db.prepare(
    "INSERT INTO recurring_bills (user_id, name, amount, due_day, category, cadence, due_month, interval_months) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(userId, p.name, toAmount(p.amount), p.due_day, p.category || "", cadence, dueMonth, interval);
  console.info("[bills] Created bill:", p.name, "id:", r.lastInsertRowid);
  eventBus.emit("data:updated", { source: "bill-added" });
  return { id: Number(r.lastInsertRowid) };
}

export interface BillUpdate {
  id: number;
  name?: string;
  amount?: number | string;
  due_day?: number;
  category?: string;
  cadence?: string;
  due_month?: number;
  interval_months?: number;
  is_priority?: boolean;
  is_active?: boolean;
  mark_paid?: boolean;
  paid_amount?: number | null;
}

// Applies whatever fields are provided: mark_paid writes the month's bill_manual_status; the rest
// patch recurring_bills (an amount change also records bill_amount_history; a cadence change keeps
// due_month consistent). Returns found:false when the id does not exist.
export function updateBill(p: BillUpdate): { found: boolean; error?: string } {
  if (!p.id) return { found: false };
  const db = getDb();
  const exists = db.prepare("SELECT due_month, interval_months FROM recurring_bills WHERE id = ?").get(p.id) as { due_month: number | null; interval_months: number | null } | undefined;
  if (!exists) return { found: false };
  const error = intervalError(p.interval_months, exists.interval_months);
  if (error) return { found: true, error };

  if (p.mark_paid !== undefined) {
    const month = currentMonth();
    if (p.mark_paid) {
      db.prepare("INSERT INTO bill_manual_status (bill_id, month, is_paid, paid_amount) VALUES (?, ?, 1, ?) ON CONFLICT(bill_id, month) DO UPDATE SET is_paid = 1, paid_amount = excluded.paid_amount")
        .run(p.id, month, p.paid_amount ?? null);
    } else {
      db.prepare("INSERT INTO bill_manual_status (bill_id, month, is_paid, paid_amount) VALUES (?, ?, 0, NULL) ON CONFLICT(bill_id, month) DO UPDATE SET is_paid = 0, paid_amount = NULL")
        .run(p.id, month);
    }
    eventBus.emit("data:updated", { source: "bill-status-changed" });
  }

  const updates: string[] = [];
  const values: (string | number | null)[] = [];
  if (p.name !== undefined) { updates.push("name = ?"); values.push(p.name); }
  if (p.amount !== undefined) {
    const amt = toAmount(p.amount);
    updates.push("amount = ?"); values.push(amt);
    db.prepare("INSERT INTO bill_amount_history (bill_id, amount, month) VALUES (?, ?, ?) ON CONFLICT(bill_id, month) DO UPDATE SET amount = excluded.amount")
      .run(p.id, amt, currentMonth());
  }
  if (p.due_day !== undefined) { updates.push("due_day = ?"); values.push(p.due_day); }
  if (p.category !== undefined) { updates.push("category = ?"); values.push(p.category); }
  if (p.interval_months !== undefined || p.cadence !== undefined) {
    const interval = resolveInterval(p);
    updates.push("interval_months = ?"); values.push(interval);
    updates.push("cadence = ?"); values.push(interval === 12 ? "yearly" : "monthly");
    updates.push("due_month = ?"); values.push(anchorMonth(interval, p.due_month, exists.due_month));
  } else if (p.due_month !== undefined) {
    updates.push("due_month = ?"); values.push(clampMonth(p.due_month));
  }
  if (p.is_priority !== undefined) { updates.push("is_priority = ?"); values.push(p.is_priority ? 1 : 0); }
  if (p.is_active !== undefined) { updates.push("is_active = ?"); values.push(p.is_active ? 1 : 0); }

  if (updates.length > 0) {
    updates.push("updated_at = datetime('now')");
    values.push(p.id);
    db.prepare(`UPDATE recurring_bills SET ${updates.join(", ")} WHERE id = ?`).run(...values);
    console.info("[bills] Updated bill", p.id);
    eventBus.emit("data:updated", { source: "bill-updated" });
  }
  return { found: true };
}

export function deleteBill(id: number): { found: boolean } {
  if (!id) return { found: false };
  const db = getDb();
  const r = db.prepare("DELETE FROM recurring_bills WHERE id = ?").run(id);
  db.prepare("DELETE FROM bill_manual_status WHERE bill_id = ?").run(id);
  db.prepare("DELETE FROM bill_amount_history WHERE bill_id = ?").run(id);
  db.prepare("DELETE FROM payee_matches WHERE source_type = 'bill' AND source_id = ?").run(id);
  console.info("[bills] Deleted bill", id);
  eventBus.emit("data:updated", { source: "bill-deleted" });
  return { found: r.changes > 0 };
}
