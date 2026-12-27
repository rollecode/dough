import { test } from "node:test";
import assert from "node:assert/strict";
import { foldSplits } from "@/lib/fold-splits";
import type { YnabTransaction } from "@/lib/ynab-context";

const row = (id: string, category: string, amount: number, split_group = ""): YnabTransaction =>
  ({ id, category, amount, split_group, date: "2026-10-01", payee: "Shop", memo: null, approved: true, cleared: "cleared" });

test("the original row's part comes first and the others in the order they were added", () => {
  // The list arrives newest row first.
  const [entry] = foldSplits([
    row("split_a_2", "Home", -5, "a"),
    row("split_a_1", "Gifts", -10, "a"),
    row("a", "Food", -25, "a"),
  ]);
  assert.deepEqual([entry.id, entry.amount, entry.parts?.map((p) => p.category)], ["a", -40, ["Food", "Gifts", "Home"]]);
});
