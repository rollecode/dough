import { getDb } from "./db";
import { localDateIso } from "./date-utils";

// A contribution can reach Dough after the investment's value was updated: the value already has the
// money, so the balance stays, but the money put in has to grow. One row per payment, so an edit or
// a delete takes back exactly what was added.

type Db = ReturnType<typeof getDb>;

export interface LateContribution {
  accountId: string;
  date: string;
  amount: number;
}

interface Basis {
  since: string;
  added_ahead: number;
}

function addToBasis(db: Db, accountId: string, contributed: number, ahead: number): void {
  db.prepare(
    "UPDATE investment_overrides SET contributed = ROUND(contributed + ?, 2), added_ahead = ROUND(added_ahead + ?, 2) WHERE ynab_account_id = ?"
  ).run(contributed, ahead, accountId);
}

// The money put in was entered as one figure: payments up to today are part of it.
export function restartLateContributions(db: Db, accountId: string): void {
  db.prepare("DELETE FROM late_contributions WHERE account_id = ?").run(accountId);
  db.prepare("UPDATE investment_overrides SET contributed_since = ?, added_ahead = 0 WHERE ynab_account_id = ?").run(localDateIso(), accountId);
}

// Bring what one payment added late in line with it; null when it is booked on the balance or gone.
export function setLateContribution(db: Db, sourceId: string, late: LateContribution | null): void {
  const old = db.prepare("SELECT account_id, amount, counted FROM late_contributions WHERE source_id = ?").get(sourceId) as
    | { account_id: string; amount: number; counted: number }
    | undefined;
  if (old && late && old.account_id === late.accountId && old.amount === late.amount) return;
  if (old) {
    addToBasis(db, old.account_id, -old.counted, old.amount - old.counted);
    db.prepare("DELETE FROM late_contributions WHERE source_id = ?").run(sourceId);
  }
  if (!late) return;

  const basis = db.prepare(
    "SELECT o.contributed_since AS since, o.added_ahead FROM investment_overrides o JOIN ynab_accounts a ON a.id = o.ynab_account_id " +
      "WHERE a.id = ? AND a.type = 'otherAsset' AND o.contributed IS NOT NULL"
  ).get(late.accountId) as Basis | undefined;
  if (!basis || late.date <= basis.since) return;

  // Money told with "Added now" is already counted; only what goes past it is new.
  const told = Math.max(0, Math.min(late.amount, basis.added_ahead));
  const counted = Math.round((late.amount - told) * 100) / 100;
  addToBasis(db, late.accountId, counted, -told);
  db.prepare("INSERT INTO late_contributions (source_id, account_id, amount, counted) VALUES (?, ?, ?, ?)").run(sourceId, late.accountId, late.amount, counted);
  console.info("[late-contributions] Counted", counted, "of", sourceId, "as put in");
}
