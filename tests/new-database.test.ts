import { signIn } from "./web-session";
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { GET as summary } from "@/app/api/summary/route";
import { GET as debtSuggestion } from "@/app/api/debts/suggestion/route";

const db = getDb();
db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (1, 'n@example.com', 'x')").run();

before(() => signIn(1));

test("the AI texts load on a database that was just created", async () => {
  const debts = await debtSuggestion(new Request("http://localhost/api/debts/suggestion?cache_only=1"));
  assert.deepEqual([debts.status, await debts.json()], [200, { suggestion: null }]);

  db.prepare("INSERT INTO ai_summaries (user_id, locale, content) VALUES (1, 'en', 'Saved')").run();
  const saved = await summary(new Request("http://localhost/api/summary?locale=en"));
  assert.deepEqual([saved.status, (await saved.json()).summary], [200, "Saved"]);
});
