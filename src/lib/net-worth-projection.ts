// Where net worth goes from here, modelled component by component: cash, investments and debts
// each move on their own rules and are added up again every year. Shared, because the browser and
// the phone drew the same chart from two copies of this once.

import { payMonth } from "./debt-payoff";

export interface ProjectionInvestment {
  balance: number;
  monthlyContribution: number;
  expectedReturn: number;
}

export interface ProjectionDebt {
  balance: number; // what is owed, positive
  interestRate: number;
  minimumPayment: number;
  monthlyTarget: number;
}

export interface ProjectionInput {
  currentNetWorth: number;
  investments: ProjectionInvestment[];
  debts: ProjectionDebt[];
  // Whole months only: a month still running would drag the average down.
  monthlyHistory: { income: number; expenses: number }[];
  currentYear: number;
  years?: number;
}

export interface ProjectionPoint {
  year: string;
  netWorth: number;
  baseline: number;
}

export interface Projection {
  timeline: ProjectionPoint[];
  finalValue: number;
  totalGrowth: number;
}

// The payment a debt with nothing set still gets, so a balance is never left to sit forever.
const FALLBACK_DEBT_PAYMENT = 50;
const PROJECTION_YEARS = 20;

export function netWorthProjection(input: ProjectionInput): Projection {
  const { currentNetWorth, investments, debts, monthlyHistory, currentYear } = input;
  const years = input.years ?? PROJECTION_YEARS;

  const investValue = investments.reduce((s, i) => s + i.balance, 0);
  const monthlyInvestContrib = investments.reduce((s, i) => s + i.monthlyContribution, 0);

  // Weighted by what each investment is actually fed; an account nothing goes into should not pull
  // the expected return around.
  const weightedReturn = investments.length === 0
    ? 0
    : monthlyInvestContrib > 0
      ? investments.reduce((s, i) => s + i.expectedReturn * i.monthlyContribution, 0) / monthlyInvestContrib
      : investments.reduce((s, i) => s + i.expectedReturn, 0) / investments.length;
  const monthlyReturn = weightedReturn / 100 / 12;

  // Income minus every expense, which already counts debt payments and investment contributions,
  // so this is what cash does each month on its own.
  const monthlyCashChange = monthlyHistory.length > 0
    ? monthlyHistory.reduce((s, h) => s + (h.income - h.expenses), 0) / monthlyHistory.length
    : 0;

  // Smallest first. A debt with nothing left has no payment to free.
  const open = debts.filter((d) => d.balance > 0).sort((a, b) => a.balance - b.balance);
  const balances = open.map((d) => d.balance);
  const rates = open.map((d) => (d.interestRate || 0) / 100 / 12);
  const payments = open.map((d) => d.minimumPayment || d.monthlyTarget || FALLBACK_DEBT_PAYMENT);
  const debtPayments = payments.reduce((s, p) => s + p, 0);
  const owed = () => balances.reduce((s, b) => s + b, 0);

  const timeline: ProjectionPoint[] = [
    { year: String(currentYear), netWorth: Math.round(currentNetWorth), baseline: Math.round(currentNetWorth) },
  ];

  // Everything that is neither an investment nor a debt, whatever the account is called.
  let cash = currentNetWorth - investValue + owed();
  let compounded = investValue;
  let contributedOnly = investValue;

  for (let year = 1; year <= years; year++) {
    for (let month = 0; month < 12; month++) {
      // The debt payments are already in the cash change; what no debt needs comes back to cash.
      cash += monthlyCashChange + payMonth(balances, rates, payments, debtPayments).left;

      compounded = compounded * (1 + monthlyReturn) + monthlyInvestContrib;
      contributedOnly += monthlyInvestContrib;
    }

    const debtLeft = owed();
    timeline.push({
      year: String(currentYear + year),
      netWorth: Math.round(cash + compounded - debtLeft),
      baseline: Math.round(cash + contributedOnly - debtLeft),
    });
  }

  const finalValue = timeline[timeline.length - 1].netWorth;
  return { timeline, finalValue, totalGrowth: finalValue - Math.round(currentNetWorth) };
}
