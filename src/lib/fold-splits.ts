import type { YnabTransaction } from "./ynab-context";

export type Entry = YnabTransaction & { isSplit?: boolean; parts?: { category: string; amount: number }[] };

// Fold split rows (sharing a split_group) into one entry showing the total and its parts.
export function foldSplits(rows: YnabTransaction[]): Entry[] {
  const groups = new Map<string, YnabTransaction[]>();
  const out: Entry[] = [];
  for (const tx of rows) {
    if (tx.split_group) {
      const arr = groups.get(tx.split_group) ?? [];
      arr.push(tx);
      groups.set(tx.split_group, arr);
    } else {
      out.push(tx);
    }
  }
  for (const [gid, group] of groups) {
    // Lists run newest first. The original row leads, since saving puts the first part on it.
    const parts = group.reverse().sort((a, b) => Number(b.id === gid) - Number(a.id === gid));
    const parent = parts[0];
    const total = Math.round(parts.reduce((s, r) => s + r.amount, 0) * 100) / 100;
    out.push({ ...parent, amount: total, isSplit: true, parts: parts.map((r) => ({ category: r.category, amount: r.amount })) });
  }
  return out;
}
