import { test } from "node:test";
import assert from "node:assert/strict";
import { splitNumbers } from "@/lib/split-numbers";

const numbers = (text: string) => splitNumbers(text).filter((_, i) => i % 2);

test("splitNumbers finds amounts, counts and percentages", () => {
  assert.deepEqual(numbers("Rent (985 €) is due. 6 days left, +21% more."), ["985 €", "6", "+21%"]);
  assert.deepEqual(numbers("Saldo: 1 234,50 €. Jakso: 7 pv."), ["1 234,50 €", "7"]);
  assert.deepEqual(numbers("Huomenna tulee rahaa"), []);
});

test("splitNumbers keeps the sentence intact", () => {
  const text = "Budget is low because Rent (985 €) is due.";
  assert.equal(splitNumbers(text).join(""), text);
});
