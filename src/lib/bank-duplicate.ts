import { getDb } from "./db";

type Db = ReturnType<typeof getDb>;

// The booking date can differ from the purchase date by this much.
const WINDOW_DAYS = 4;
const USED = "manual_";

// The purchase already in Dough that a bank row stands for, if any. Same account and total, whole
// purchases only: the parts of a split are summed. Rows the bank delivered and starting balances are
// never one, and a reconciliation only covers what happened up to its date.
export function findHandEntry(db: Db, accountId: string, amount: number, date: string): string | undefined {
  return db.prepare(
    "SELECT purchase FROM (" +
      "SELECT COALESCE(NULLIF(split_group, ''), ynab_id) AS purchase, MIN(date) AS day FROM transactions " +
      `WHERE account_id = @accountId AND date BETWEEN date(@date, '-${WINDOW_DAYS} days') AND date(@date, '+${WINDOW_DAYS} days') ` +
      "GROUP BY purchase HAVING ROUND(SUM(amount), 2) = ROUND(@amount, 2) " +
      "AND MAX(ynab_id GLOB 'synci_*' OR ynab_id GLOB 'split_*synci_*' OR ynab_id GLOB 'start_*' OR (ynab_id GLOB 'recon_*' AND date < @date)) = 0" +
      `) WHERE '${USED}' || purchase NOT IN (SELECT synci_tx_id FROM synci_processed) ` +
      "ORDER BY ABS(julianday(day) - julianday(@date)) LIMIT 1"
  ).pluck().get({ accountId, amount, date }) as string | undefined;
}

// One hand entry stands for one bank row, so an equal purchase after it is still imported.
export function markHandEntryUsed(db: Db, purchase: string): void {
  db.prepare("INSERT OR IGNORE INTO synci_processed (synci_tx_id) VALUES (?)").run(USED + purchase);
}
