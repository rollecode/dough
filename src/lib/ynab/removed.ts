import { getDb } from "@/lib/db";
import { forgetMatches } from "@/lib/matching";

type Db = ReturnType<typeof getDb>;

// Rows that never came from YNAB: bank rows, split parts, and what Dough books itself.
const NOT_FROM_YNAB = ["synci_", "split_", "link_", "local_", "recon_", "start_"];

export const FROM_YNAB_SQL = NOT_FROM_YNAB.map((prefix) => `ynab_id NOT GLOB '${prefix}*'`).join(" AND ");

// Delete the rows YNAB no longer has, with the parts they were split into. An empty answer deletes
// nothing: it says more about the answer than about the budget.
export function deleteRemoved(db: Db, since: string, kept: Set<string>): number {
  if (kept.size === 0) return 0;
  const rows = db.prepare(`SELECT DISTINCT ynab_id FROM transactions WHERE date >= ? AND ${FROM_YNAB_SQL}`).pluck().all(since) as string[];
  const removed = rows.filter((id) => !kept.has(id));
  for (const id of removed) {
    db.prepare("DELETE FROM transactions WHERE ynab_id = ? OR split_group = ?").run(id, id);
  }
  forgetMatches(removed);
  return removed.length;
}
