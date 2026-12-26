import type { getDb } from "./db";

// The income sources whose money has arrived in a month (YYYY-MM): what was marked by hand wins over
// what matching found.
export function receivedIncomeIds(db: ReturnType<typeof getDb>, month: string): Set<number> {
  const received = new Set(
    db.prepare("SELECT source_id FROM monthly_matches WHERE source_type = 'income' AND month = ?").pluck().all(month) as number[]
  );
  const marked = db.prepare("SELECT income_id, is_received FROM income_manual_status WHERE month = ?").all(month) as { income_id: number; is_received: number }[];
  for (const { income_id, is_received } of marked) {
    if (is_received) {
      received.add(income_id);
    } else {
      received.delete(income_id);
    }
  }
  return received;
}
