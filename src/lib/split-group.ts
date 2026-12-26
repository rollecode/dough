import { getDb } from "./db";

type Db = ReturnType<typeof getDb>;

export interface PurchaseRow {
  ynab_id: string;
  date: string;
  amount: number;
  payee: string;
  category: string;
  memo: string | null;
  account_id: string;
  approved: number;
  cleared: string;
  budget_excluded: number;
}

// All rows of the purchase that `id` is the first row or a part of, the first row in front. One row
// when it is not split, none when the id is unknown.
export function purchaseRows(db: Db, id: string): PurchaseRow[] {
  return db.prepare(
    "SELECT ynab_id, date, amount, payee, COALESCE(category, '') AS category, memo, account_id, approved, cleared, " +
      "COALESCE(budget_excluded, 0) AS budget_excluded FROM transactions " +
      "WHERE ynab_id = ? OR (split_group != '' AND split_group = (SELECT split_group FROM transactions WHERE ynab_id = ?)) " +
      "ORDER BY ynab_id = split_group DESC, id"
  ).all(id, id) as PurchaseRow[];
}

export const toCents = (amount: number) => Math.round(amount * 100);

export const totalCents = (rows: { amount: number }[]) => rows.reduce((sum, r) => sum + toCents(r.amount), 0);
