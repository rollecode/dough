import { signIn } from "./web-session";
import { mock, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { dashboardFor } from "@/lib/dashboard-for";
import { GET as webTrends } from "@/app/api/trends/route";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'c@example.com', 'x')").run();
db.prepare("INSERT INTO ynab_accounts (id, name, type, balance, cleared_balance, on_budget, closed, source) VALUES ('Bank', 'Bank', 'checking', 900, 900, 1, 0, 'manual')").run();
const spend = (id: string, date: string, amount: number) =>
  db.prepare("INSERT INTO transactions (user_id, ynab_id, date, amount, payee, category, account_id) VALUES (1, ?, ?, ?, 'Shop', 'Food', 'Bank')").run(id, date, -amount);

test("a long month's last day compares with the whole shorter month only", async () => {
  for (const [day, last, first] of [["2027-03-31", "2027-02-10", "2027-03-02"], ["2026-12-31", "2026-11-10", "2026-12-01"]]) {
    db.prepare("DELETE FROM transactions").run();
    spend("last", last, 100);
    spend("first", first, 40);
    mock.timers.enable({ apis: ["Date"], now: new Date(`${day}T12:00:00`) });
    await signIn(1);
    const web = (await (await webTrends()).json()).trends[0];
    const model = dashboardFor(1).trends[0];
    mock.timers.reset();
    assert.deepEqual([web.lastMonth, web.thisMonth, model.last_month, model.this_month], [100, 40, 100, 40], day);
  }
});
