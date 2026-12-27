// How long a set of debts takes to clear and what the interest costs on the way, paid smallest
// first (snowball) or dearest first (avalanche). Shared by the debts page and /api/v1/debts so the
// browser and a phone cannot answer differently.

// A debt account holds what is owed as a negative balance. One paid past zero is owed nothing.
export const owedOn = (balance: number) => Math.max(0, -balance);

export interface PayoffDebt {
  balance: number;
  interestRate: number;
  minimumPayment: number;
  monthlyTarget?: number;
}

export interface Payoff {
  timeline: { month: string; total: number }[];
  months: number;
  totalInterest: number;
  // False when debt is still left at the horizon: months and interest are then only that far.
  cleared: boolean;
}

// A debt with no payment set still has to be paid something, or the simulation never ends.
export const ASSUMED_MINIMUM = 50;

const paymentOf = (d: PayoffDebt) => d.minimumPayment || d.monthlyTarget || 0;

const lacksPayment = (d: PayoffDebt) => d.balance > 0 && !paymentOf(d);

// Whether the payoff rests on a payment nobody has set.
export const assumesPayment = (debts: PayoffDebt[]) => debts.some(lacksPayment);

// Ten years. Past that the answer is "not on these payments", not a longer number.
const HORIZON_MONTHS = 120;

// One month of a set of debts, in order: interest, each open debt's minimum, then the rest of the pool
// to the first open debts. Changes the balances; `left` is what no debt needed any more.
export function payMonth(balances: number[], rates: number[], minimums: number[], pool: number): { interest: number; left: number } {
  let totalInterest = 0;
  for (let i = 0; i < balances.length; i++) {
    if (balances[i] <= 0) {
      continue;
    }
    const interest = balances[i] * rates[i];
    totalInterest += interest;
    balances[i] += interest;
  }

  let left = pool;
  for (const limits of [minimums, balances]) {
    for (let i = 0; i < balances.length; i++) {
      const payment = Math.min(limits[i], balances[i], left);
      balances[i] -= payment;
      left -= payment;
    }
  }

  for (let i = 0; i < balances.length; i++) {
    if (balances[i] < 1) {
      balances[i] = 0;
    }
  }
  return { interest: totalInterest, left };
}

export function calculatePayoff(
  debts: PayoffDebt[],
  extraPayment: number,
  sortFn: (a: PayoffDebt, b: PayoffDebt) => number,
  // The iPhone app reads the English names from the API, so they stay the default.
  locale = "en"
): Payoff {
  if (debts.length === 0) return { timeline: [], months: 0, totalInterest: 0, cleared: true };

  const sorted = [...debts].sort(sortFn);
  const balances = sorted.map((d) => d.balance);
  const rates = sorted.map((d) => d.interestRate / 100 / 12);
  const minPayments = sorted.map((d) => (lacksPayment(d) ? ASSUMED_MINIMUM : paymentOf(d)));
  const timeline: { month: string; total: number }[] = [];
  let month = 0;
  let totalInterest = 0;

  // The month's whole payment stays the same as debts close: every minimum plus the extra. Each open
  // debt gets its minimum first; what is left goes to the first open debt in order, then the next.
  const monthlyPool = minPayments.reduce((s, p) => s + p, 0) + extraPayment;

  while (balances.some((b) => b > 0) && month < HORIZON_MONTHS) {
    totalInterest += payMonth(balances, rates, minPayments, monthlyPool).interest;
    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth() + month, 1);
    timeline.push({
      month: date.toLocaleDateString(locale, { month: "short", year: "2-digit" }),
      total: Math.round(balances.reduce((s, b) => s + b, 0)),
    });
    month++;
  }

  return { timeline, months: month, totalInterest: Math.round(totalInterest), cleared: balances.every((b) => b <= 0) };
}

export function snowball(debts: PayoffDebt[], extraPayment = 0): Payoff {
  return calculatePayoff(debts, extraPayment, (a, b) => a.balance - b.balance);
}

export function avalanche(debts: PayoffDebt[], extraPayment = 0): Payoff {
  return calculatePayoff(debts, extraPayment, (a, b) => b.interestRate - a.interestRate);
}
