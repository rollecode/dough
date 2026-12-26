import { getDb } from "@/lib/db";
import { eventBus } from "@/lib/event-bus";
import { syncPurchaseLegs } from "@/lib/linked-payments";
import { INTERNAL_TRANSFER_CATEGORY } from "@/lib/transaction-utils";
import { markNotTransfer, releasePeer } from "@/lib/transfer-pairing";
import { purchaseRows, toCents, totalCents } from "@/lib/split-group";

// Splitting a transaction across categories, stored as child rows sharing the parent's id as their
// split_group. Each child is a normal categorised row, so budget activity and the account balance
// are unchanged. Shared by the session route and /api/v1/transactions/split.

export interface SplitLine {
  category: string;
  amount: number;
}

export type SplitResult = { parts: number } | { error: string; code: number; total?: number; sum?: number };

export function splitTransaction(userId: number, transactionId: string, splits: SplitLine[]): SplitResult {
  if (!transactionId || splits.length === 0) {
    return { error: "transaction_id and at least one split required", code: 400 };
  }

  const db = getDb();
  const rows = purchaseRows(db, transactionId);
  if (rows.length === 0) return { error: "Transaction not found", code: 404 };
  const parent = rows[0];
  const id = parent.ynab_id;

  const lines = splits.map((s) => ({ category: String(s?.category || ""), cents: toCents(Number(s?.amount)) }));
  if (!lines.every((l) => l.cents > 0)) {
    console.warn("[split]", id, "refused: a part is not a positive number");
    return { error: "Each part needs a positive amount", code: 400 };
  }

  const signedTotal = totalCents(rows);
  const sign = signedTotal < 0 ? -1 : 1;
  const total = Math.abs(signedTotal);
  const sum = lines.reduce((a, l) => a + l.cents, 0);

  // Rounding may leave a cent per part; it goes onto the last one. Anything more is a mistake.
  const last = lines[lines.length - 1];
  if (Math.abs(total - sum) > lines.length || last.cents + total - sum <= 0) {
    console.warn("[split]", id, "refused: the parts do not add up");
    return {
      error: `The parts add up to ${(sum / 100).toFixed(2)} but the transaction is ${(total / 100).toFixed(2)}`,
      code: 400,
      total: total / 100,
      sum: sum / 100,
    };
  }
  last.cents += total - sum;
  const amountOf = (line: { cents: number }) => (sign * line.cents) / 100;

  const run = db.transaction(() => {
    // A row that is no longer the same transfer lets go of its other side.
    const staysTransfer = lines[0].category === INTERNAL_TRANSFER_CATEGORY && toCents(parent.amount) === sign * lines[0].cents;
    if (!staysTransfer) {
      releasePeer(db, id);
      markNotTransfer(db, id);
    }
    for (const part of rows.slice(1)) {
      releasePeer(db, part.ynab_id);
      db.prepare("DELETE FROM transactions WHERE ynab_id = ?").run(part.ynab_id);
    }

    db.prepare("UPDATE transactions SET category = ?, amount = ?, split_group = ? WHERE ynab_id = ?")
      .run(lines[0].category, amountOf(lines[0]), lines.length > 1 ? id : "", id);

    const insert = db.prepare(
      "INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, memo, account_id, approved, cleared, budget_excluded, split_group) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    const taken = db.prepare("SELECT 1 FROM transactions WHERE ynab_id = ?");
    let n = 0;
    const partIds = lines.slice(1).map((line) => {
      do {
        n++;
      } while (taken.get(`split_${id}_${n}`));
      const partId = `split_${id}_${n}`;
      insert.run(
        userId, partId, parent.date, amountOf(line), parent.payee, line.category, parent.memo || "", parent.account_id || "",
        parent.approved, parent.cleared, parent.budget_excluded, id
      );
      return partId;
    });

    syncPurchaseLegs(db, userId, [...new Set([...rows.map((r) => r.ynab_id), ...partIds])]);
  });
  run();

  console.info("[split]", id, lines.length === 1 ? "unsplit" : `split into ${lines.length}`);
  eventBus.emit("data:updated", { source: "transaction-split", userId });
  return { parts: lines.length };
}
