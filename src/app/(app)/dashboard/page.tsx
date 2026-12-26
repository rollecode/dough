"use client";

import { useState, useEffect, useCallback } from "react";
import { useEvent } from "@/lib/use-events";
import { useLocale } from "@/lib/locale-context";
import { isTransfer } from "@/lib/transaction-utils";
import { billDueInMonth } from "@/lib/bills";
import { useYnab } from "@/lib/ynab-context";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { DailyAllowance } from "@/components/dashboard/daily-allowance";
import { AiSummary } from "@/components/dashboard/ai-summary";
import { EntryReminder } from "@/components/dashboard/entry-reminder";
import { PersonalGreeting } from "@/components/dashboard/personal-greeting";
import { SpendingFlow } from "@/components/dashboard/spending-flow";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { useDashboardModel } from "@/lib/use-dashboard-model";
import { localDateIso } from "@/lib/date-utils";
import { fixedCostMatcher } from "@/lib/fixed-costs";
import { AddExpenseDialog } from "@/components/shared/add-expense-dialog";

// Below-the-fold sections load lazily (client-side) behind a skeleton, so the top of the
// dashboard paints fast on mobile instead of rendering every chart up front.
const chartFallback = () => <Skeleton className="app-loading-block" />;
const SpendingChart = dynamic(() => import("@/components/dashboard/spending-chart").then((m) => ({ default: m.SpendingChart })), { ssr: false, loading: chartFallback });
const CategoryBreakdown = dynamic(() => import("@/components/dashboard/category-breakdown").then((m) => ({ default: m.CategoryBreakdown })), { ssr: false, loading: chartFallback });
const CashFlowChart = dynamic(() => import("@/components/dashboard/cash-flow").then((m) => ({ default: m.CashFlowChart })), { ssr: false, loading: chartFallback });
const RecentTransactions = dynamic(() => import("@/components/dashboard/recent-transactions").then((m) => ({ default: m.RecentTransactions })), { ssr: false, loading: chartFallback });
const NetWorth = dynamic(() => import("@/components/dashboard/net-worth").then((m) => ({ default: m.NetWorth })), { ssr: false, loading: chartFallback });
const SpendingHeatmap = dynamic(() => import("@/components/dashboard/spending-heatmap").then((m) => ({ default: m.SpendingHeatmap })), { ssr: false, loading: chartFallback });
const SpendingTrends = dynamic(() => import("@/components/dashboard/spending-trends").then((m) => ({ default: m.SpendingTrends })), { ssr: false, loading: chartFallback });
import { Button } from "@/components/ui/button";
import { RefreshCw, Info } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fi as fiFns, enUS } from "date-fns/locale";

// Chart colors for categories. Hues stay clear of green, amber and red so a spending slice
// can never read as income or as a warning; the last slot is the neutral "other".
const CATEGORY_COLORS = ["var(--cat-1)", "var(--cat-2)", "var(--cat-3)", "var(--cat-4)", "var(--cat-5)", "var(--cat-6)"];

interface IncomeSource {
  id: number;
  name: string;
  amount: number;
  expected_day: number;
  is_recurring: number;
  is_active: number;
}

export default function DashboardPage() {
  // The daily budget and today's figures, the ones the app and Dougie read.
  const model = useDashboardModel();
  const { t, locale } = useLocale();
  const { data, loading, connected, error: ynabError, sync, savingRate, refresh } = useYnab();
  const [incomes, setIncomes] = useState<IncomeSource[]>([]);
  const [matchedIncomeIds, setMatchedIncomeIds] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<{ income: number; expenses: number } | null>(null);
  const [dashInfoOpen, setDashInfoOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [matchedBillIds, setMatchedBillIds] = useState<Set<number>>(new Set());
  const [bills, setBills] = useState<{ id: number; name: string; amount: number; due_day: number; is_active: number; is_paid: boolean; cadence?: string; due_month?: number | null; is_priority?: number }[]>([]);
  const [investmentMonthly, setInvestmentMonthly] = useState(0);
  const [debtMonthly, setDebtMonthly] = useState(0);
  const [excludedAccountIds, setExcludedAccountIds] = useState<string[]>([]);
  const [householdSize, setHouseholdSize] = useState(1);
  const [monthlyHistory, setMonthlyHistory] = useState<{ month: string; income: number; expenses: number; categories_json?: string }[]>([]);
  const [lastYnabSync, setLastYnabSync] = useState<string | null>(null);
  const [sideDataLoaded, setSideDataLoaded] = useState(false);
  const [trendData, setTrendData] = useState<{ category: string; categoryId?: number | null; thisMonth: number; lastMonth: number }[]>([]);

  const loadSideData = useCallback(() => {
    // Each fetch has a timeout and falls back to {} so a single stalled request on a flaky mobile
    // connection cannot hang the whole dashboard forever (Promise.all always settles).
    const safeFetch = (url: string) =>
      fetch(url, { signal: AbortSignal.timeout(12000) }).then((r) => r.json()).catch(() => ({}));
    Promise.all([
      safeFetch("/api/income"),
      safeFetch("/api/matches"),
      safeFetch("/api/bills"),
      safeFetch("/api/household"),
      safeFetch("/api/investments"),
      safeFetch("/api/debts"),
      safeFetch("/api/monthly-history"),
      safeFetch("/api/subscriptions"),
    ]).then(([incomeData, matchData, billsData, householdData, investmentData, debtData, historyData, subsData]) => {
      if (householdData.settings?.last_ynab_sync) setLastYnabSync(householdData.settings.last_ynab_sync);
      if (householdData.settings?.household_size) setHouseholdSize(parseInt(householdData.settings.household_size, 10) || 1);
      if (householdData.settings?.budget_excluded_accounts) {
        try { setExcludedAccountIds(JSON.parse(householdData.settings.budget_excluded_accounts)); } catch {}
      }
      if (incomeData.incomes) setIncomes(incomeData.incomes);
      // Merge subscriptions into bills for unified calculations
      const allBills = [...(billsData.bills || [])];
      if (subsData.subscriptions) {
        for (const sub of subsData.subscriptions) {
          allBills.push({ id: sub.id + 10000, name: sub.name, amount: sub.amount, due_day: sub.due_day, is_active: sub.is_active, is_paid: sub.is_paid, cadence: sub.interval_months === 12 ? "yearly" : "monthly", due_month: sub.due_month ?? null, interval_months: sub.interval_months ?? 1 });
        }
      }
      setBills(allBills);
      if (investmentData.investments) {
        const totalMonthly = investmentData.investments
          .reduce((s: number, i: { monthlyContribution: number }) => s + i.monthlyContribution, 0);
        setInvestmentMonthly(totalMonthly);
      }
      if (debtData.debts) {
        const totalDebtPayments = debtData.debts
          .filter((d: { balance: number }) => d.balance > 0)
          .reduce((s: number, d: { minimumPayment: number; monthlyTarget: number }) => s + (d.minimumPayment || d.monthlyTarget || 0), 0);
        setDebtMonthly(totalDebtPayments);
      }
      if (matchData.monthlyMatches) {
        const incIds = new Set<number>();
        const billIds = new Set<number>();
        for (const m of matchData.monthlyMatches) {
          if (m.source_type === "income") incIds.add(m.source_id);
          if (m.source_type === "bill") billIds.add(m.source_id);
        }
        setMatchedIncomeIds(incIds);
        setMatchedBillIds(billIds);
      }
      if (historyData.snapshots) setMonthlyHistory(historyData.snapshots);
      setSideDataLoaded(true);
    }).catch(() => { setSideDataLoaded(true); });
  }, []);

  useEffect(() => { loadSideData(); }, [loadSideData]);

  useEffect(() => {
    fetch("/api/trends").then((r) => r.json()).then((d) => { if (d.trends) setTrendData(d.trends); }).catch(() => {});
    fetch("/api/month-status").then((r) => r.json()).then((d) => {
      if (typeof d.expenses === "number") setStatus(d);
    }).catch(() => {});
  }, []);

  // SSE: re-fetch income/bills and YNAB cache when data changes
  useEvent("data:updated", useCallback(() => { loadSideData(); refresh(); }, [loadSideData, refresh]));

  // Update sync timestamp when YNAB data changes
  useEffect(() => {
    if (data?.syncedAt) setLastYnabSync(data.syncedAt);
  }, [data?.syncedAt]);


  if (loading && !data) return <DashboardSkeleton />;

  if (ynabError && !data) {
    return (
      <div className="page-stack">
        <div>
          <h1 className="page-heading">{t.dashboard.title}</h1>
          <div className="error-banner">
            <p className="error-banner-text">{ynabError}</p>
            <Button variant="outline" size="sm" onClick={() => { if (typeof window !== "undefined") localStorage.removeItem("dough-last-sync"); sync(); }} disabled={loading}>
              <RefreshCw className={loading ? "icon-sm animate-spin" : "icon-sm"} />
              {locale === "fi" ? "Yritä uudelleen" : "Retry"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!connected && !data) {
    return (
      <div className="page-stack">
        <div>
          <h1 className="page-heading">{t.dashboard.title}</h1>
          <p className="page-subtitle">{t.settings.ynabDescription}</p>
        </div>
      </div>
    );
  }

  if (!data || !sideDataLoaded || model === undefined) return <DashboardSkeleton />;

  if (model === null) {
    return (
      <div className="page-stack">
        <div>
          <h1 className="page-heading">{t.dashboard.title}</h1>
          <div className="error-banner">
            <p className="error-banner-text">{locale === "fi" ? "Päiväbudjettia ei saatu ladattua." : "The daily budget could not be loaded."}</p>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
              <RefreshCw className="icon-sm" />
              {locale === "fi" ? "Yritä uudelleen" : "Retry"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Calculate daily budget from real data
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate();
  const monthActivity = Math.abs(data.monthBudget.activity);
  const toBeBudgeted = data.monthBudget.toBeBudgeted;

  // Real income from YNAB month budget (matches YNAB's own reports)
  const realIncome = data.monthBudget.income;

  // Available = total checking + savings accounts (excluding budget-excluded accounts)
  const availableBalance = Math.round(
    data.summary.accounts
      .filter((a) => (a.type === "checking" || a.type === "savings") && !excludedAccountIds.includes(a.id))
      .reduce((s, a) => s + a.balance, 0) * 100
  ) / 100;

  // Upcoming income = active, unmatched income sources with expected_day still ahead
  const today = now.getDate();
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  // day 0 = last day of month; also clamp any day past the month's end (e.g. 31 in June -> 30)
  const resolveDay = (day: number) => day === 0 ? lastDayOfMonth : Math.min(day, lastDayOfMonth);
  const upcomingIncome = incomes
    .filter((i) => i.is_active && resolveDay(i.expected_day) > today && !matchedIncomeIds.has(i.id))
    .reduce((s, i) => s + i.amount, 0);

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const billNames = new Set(bills.map((b) => b.name?.toLowerCase()).filter(Boolean));
  // Build set of debt account names and investment-related categories for exclusion
  const debtAccountNames = new Set(
    data.summary.accounts
      .filter((a) => a.type === "otherDebt")
      .map((a) => a.name.toLowerCase())
  );
  const isFixedCost = fixedCostMatcher([...billNames], [...debtAccountNames]);
  // Actual discretionary spend per date. The streak prefers this over daily_budget_history, whose
  // rows are snapshots written while the dashboard happened to be open: open it in the morning,
  // spend in the evening, and the row stays at zero for a day that had spending on it.
  const spentByDate: Record<string, number> = {};
  for (const t of data.transactions) {
    if (t.amount >= 0 || t.excluded || isTransfer(t.payee, t.category) || isFixedCost(t.payee, t.category)) continue;
    spentByDate[t.date] = (spentByDate[t.date] ?? 0) + Math.abs(t.amount);
  }

  const curMonth1 = now.getMonth() + 1;
  const nxtMonth1 = (now.getMonth() + 1) % 12 + 1;
  const { amount: dailyBudget, notice } = model.daily_budget;
  const budgetNotice = notice && {
    obligationName: notice.obligation_name,
    obligationAmount: notice.obligation_amount,
    savingReserve: notice.saving_reserve,
    href: notice.link_to === "debt" ? "/debts" : notice.link_to === "bill" ? "/bills" : "/settings",
    linkTo: notice.link_to,
  };
  const { spent: todaySpentAll, spent_personal: todaySpentPersonal, remaining: todayRemaining, suggested_for_you: suggestedForYou } = model.today;

  const daysPassed = now.getDate();
  const monthStartStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const monthToDate = data.transactions.filter((t) => t.date >= monthStartStr && t.date <= todayStr);
  const realSpendingTotal = monthToDate
    .filter((t) => t.amount < 0 && !t.excluded && !isTransfer(t.payee, t.category))
    .reduce((s, t) => s + Math.abs(t.amount), 0);

  // Separate bills from discretionary for accurate projection
  // Only what falls due this month: a yearly bill or subscription counts in its own month.
  const totalBillsAmount = bills.filter((b) => b.is_active && billDueInMonth(b, curMonth1)).reduce((s, b) => s + b.amount, 0);
  const paidBillsAmount = bills
    .filter((b) => b.is_active && b.is_paid && billDueInMonth(b, curMonth1))
    .reduce((s, b) => s + b.amount, 0);
  const unpaidBillsAmount = totalBillsAmount - paidBillsAmount;
  const discretionarySpending = Math.max(0, realSpendingTotal - paidBillsAmount);
  const dailyDiscretionary = daysPassed > 0 ? Math.round((discretionarySpending / daysPassed) * 100) / 100 : 0;

  const projectedMonthEnd = Math.round((availableBalance + upcomingIncome - unpaidBillsAmount - (dailyDiscretionary * daysLeft)) * 100) / 100;

  // Week-over-week spending trend
  const thisWeekStart = today - ((today - 1) % 7);
  const lastWeekStart = thisWeekStart - 7;
  const lastWeekEnd = thisWeekStart - 1;
  const thisWeekDays = today - thisWeekStart + 1;

  const spendInRange = (start: number, end: number) =>
    data.transactions
      .filter((t) => {
        const day = parseInt(t.date.split("-")[2], 10);
        return day >= start && day <= end && t.amount < 0 && !t.excluded && !isTransfer(t.payee, t.category);
      })
      .reduce((s, t) => s + Math.abs(t.amount), 0);

  const thisWeekSpend = spendInRange(thisWeekStart, today);
  const lastWeekSpend = lastWeekStart >= 1 ? spendInRange(lastWeekStart, lastWeekEnd) : 0;

  // Normalize to daily average for fair comparison
  const thisWeekDaily = thisWeekDays > 0 ? thisWeekSpend / thisWeekDays : 0;
  const lastWeekDaily = lastWeekStart >= 1 ? lastWeekSpend / 7 : 0;
  const trendPercent = lastWeekDaily > 0 ? Math.round(((thisWeekDaily - lastWeekDaily) / lastWeekDaily) * 100) : 0;

  // Build spending chart data from transactions (exclude transfers)
  const spendingByDay: Record<string, number> = {};
  const sortedTx = [...data.transactions]
    .filter((t) => t.amount < 0 && !t.excluded && !isTransfer(t.payee, t.category))
    .sort((a, b) => a.date.localeCompare(b.date));

  let cumulative = 0;
  for (const tx of sortedTx) {
    const day = parseInt(tx.date.split("-")[2], 10);
    cumulative += Math.abs(tx.amount);
    spendingByDay[day] = Math.round(cumulative);
  }


  // Combined income for charts
  const totalExpectedIncome = incomes
    .filter((i) => i.is_active)
    .reduce((s, i) => s + i.amount, 0);
  const combinedIncome = Math.max(realIncome, totalExpectedIncome);

  // Discretionary budget = income minus ALL fixed costs
  const totalBillsFull = bills.filter((b) => b.is_active).reduce((s, b) => s + b.amount, 0);
  const discretionaryBudget = Math.max(0, combinedIncome - savingRate - totalBillsFull - debtMonthly - investmentMonthly);
  const discretionaryTargetPerDay = discretionaryBudget > 0 ? discretionaryBudget / daysInMonth : 0;
  console.debug("[dashboard] discretionary:", Math.round(discretionaryBudget), "daily:", Math.round(discretionaryTargetPerDay), "budget:", dailyBudget);

  // Month-end expenses estimate. The remaining days are projected at the PLANNED discretionary
  // rate (zero when there is no discretionary room), never the actual month-to-date burn.
  // Extrapolating the burn multiplied a one-off or a late-synced past purchase across the rest of
  // the month, spiking the estimate. Real past spending still counts once via realSpendingTotal.
  // Income and the month-end estimate are computed on the server and fetched, not assembled from
  // whatever this page happens to have loaded. Two copies of the assembly disagreed for a week.
  const monthExpensesEstimate = status?.expenses ?? 0;

  // Spending chart: ALL spending with Vakaa talous target (income - savings) / days
  const totalTargetPerDay = combinedIncome > 0 && savingRate > 0
    ? (combinedIncome - savingRate) / daysInMonth
    : 0;
  const spendingData = Array.from({ length: now.getDate() }, (_, i) => ({
    date: `${i + 1}.`,
    day: localDateIso(new Date(now.getFullYear(), now.getMonth(), i + 1)),
    spent: spendingByDay[i + 1] || (i > 0 ? spendingByDay[i] || 0 : 0),
    ...(totalTargetPerDay > 0 ? { savingsTarget: Math.round(totalTargetPerDay * (i + 1)) } : {}),
  }));
  // Fill forward missing days
  for (let i = 1; i < spendingData.length; i++) {
    if (spendingData[i].spent === 0 && spendingData[i - 1].spent > 0) {
      spendingData[i].spent = spendingData[i - 1].spent;
    }
  }

  // Top categories by spending this month
  const categorySpending = data.monthBudget.categories
    .filter((c) => c.activity < 0 && c.name !== "Inflow: Ready to Assign")
    .sort((a, b) => a.activity - b.activity)
    .slice(0, 6)
    .map((c, i) => ({
      name: c.name,
      amount: Math.round(Math.abs(c.activity) * 100) / 100,
      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    }));

  const totalCategorySpending = categorySpending.reduce((s, c) => s + c.amount, 0);

  // The newest five, not transfers, reaching back before the 1st when the month is young
  const recentTransactions = [...(data.recentTransactions ?? data.transactions)]
    .filter((tx) => !isTransfer(tx.payee, tx.category))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
    .map((tx) => ({
      id: tx.id,
      date: tx.date,
      payee: tx.payee,
      category: tx.category,
      amount: tx.amount,
    }));



  // Cash flow – current month + up to 4 historical months (5 total)
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const historicalMonths = monthlyHistory
    .filter((s) => s.month !== currentMonthStr)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-4);

  const cashFlowData = [
    ...historicalMonths.map((s) => {
      const [y, m] = s.month.split("-");
      return {
        month: new Date(parseInt(y), parseInt(m) - 1, 1).toLocaleDateString(locale === "fi" ? "fi" : "en", { month: "short" }),
        income: Math.round(s.income * 100) / 100,
        expenses: Math.round(s.expenses * 100) / 100,
        net: Math.round((s.income - s.expenses) * 100) / 100,
        upcomingIncome: 0,
      };
    }),
    {
      month: now.toLocaleDateString(locale === "fi" ? "fi" : "en", { month: "short" }),
      income: Math.round(realIncome * 100) / 100,
      expenses: Math.round(monthActivity * 100) / 100,
      net: Math.round((realIncome - monthActivity) * 100) / 100,
      upcomingIncome: Math.round(upcomingIncome * 100) / 100,
    },
  ];

  return (
    <div className="page-stack dashboard-page">
      <div className="page-header-row">
        <div>
        <h1 className="page-heading">
          {t.dashboard.title}
          <span className={`metric-info-wrap ${dashInfoOpen ? "is-open" : ""}`}>
            <button type="button" className="metric-info-trigger" onClick={() => setDashInfoOpen((v) => !v)}>
              <Info />
            </button>
            <span className="metric-info-popup">
              {locale === "fi"
                ? "Mittari voi näyttää '€ yli' vaikka tilillä on rahaa. Yli-summa muodostuu kahdesta osasta: 1) kuukauden meno ylittää tulot ja saldoa puretaan, ja 2) suunniteltuja laskuja jää maksamatta ja se raha menee päivittäiseen elämään. Tilillä on puskuria jota nakerretaan kuukausittain. Jos kuvio jatkuu, puskuri loppuu joskus. Mittari varoittaa tästä, ei siitä että rahat olisivat juuri nyt loppu."
                : "The chart can show 'over' even when there is money in the account. The over-amount is two things combined: 1) monthly spending exceeds income and the balance is being drawn down, and 2) some planned bills go unpaid and that money goes to daily life. The buffer in the account shrinks each month. If the pattern continues, the buffer eventually runs out. The chart warns about that, not about being broke today."}
            </span>
          </span>
        </h1>
        </div>
        {connected && (
          <div className="sync-row">
            {lastYnabSync && (
              <span className="sync-time">
                {formatDistanceToNow(new Date(lastYnabSync), { addSuffix: true, locale: locale === "fi" ? fiFns : enUS })}
              </span>
            )}
            <Button variant="outline" size="sm" onClick={() => { if (typeof window !== "undefined") localStorage.removeItem("dough-last-sync"); sync(); }} disabled={loading}>
              <RefreshCw className={loading ? "icon-sm animate-spin" : "icon-sm"} />
            </Button>
          </div>
        )}
      </div>

      <EntryReminder
        lastTransactionDate={recentTransactions.length > 0 ? recentTransactions[0].date : null}
        onAddExpense={() => setAddOpen(true)}
      />
      <AddExpenseDialog open={addOpen} onOpenChange={setAddOpen} />

      <PersonalGreeting
        todaySpentPersonal={todaySpentPersonal}
        todaySpentAll={todaySpentAll}
        dailyBudget={dailyBudget}
        todayRemaining={todayRemaining}
        suggestedForYou={suggestedForYou}
      />

      <SpendingFlow />

      <AiSummary />

      <DailyAllowance
        dailyBudget={dailyBudget}
        tomorrowBudget={model.daily_budget.tomorrow}
        budgetNotice={budgetNotice}
        availableBalance={availableBalance}
        billsDelayNeeded={model.daily_budget.bills_delay_needed}
        budgetWithBills={model.daily_budget.with_bills}
        thresholds={model.daily_budget.thresholds}
        upcomingBills={(() => {
          // A yearly bill counts only in its due month, matching the Laskut page and daily budget.
          const thisMonth = bills.filter((b) => b.is_active && !b.is_paid && billDueInMonth(b, curMonth1)).reduce((s, b) => s + b.amount, 0);
          if (thisMonth > 0) return thisMonth;
          // All paid this month — show next month's bills before next income
          const nextIncDay = incomes.filter((i) => i.is_active).map((i) => resolveDay(i.expected_day)).sort((a, b) => a - b)[0] || 31;
          return bills.filter((b) => b.is_active && b.due_day <= nextIncDay && billDueInMonth(b, nxtMonth1)).reduce((s, b) => s + b.amount, 0);
        })()}
        upcomingObligations={model.obligations.items.map((o) => ({ name: o.name, amount: o.amount, dueDay: o.due_day, absDay: o.abs_day }))}
        accountCount={data.summary.accounts.filter((a) => (a.type === "checking" || a.type === "savings") && !excludedAccountIds.includes(a.id)).length}
        billCount={(() => {
          const thisMonth = bills.filter((b) => b.is_active && !b.is_paid).length;
          if (thisMonth > 0) return thisMonth;
          const nextIncDay = incomes.filter((i) => i.is_active).map((i) => resolveDay(i.expected_day)).sort((a, b) => a - b)[0] || 31;
          return bills.filter((b) => b.is_active && b.due_day <= nextIncDay).length;
        })()}
        nextIncomeAmount={(() => {
          const next = incomes
            .filter((i) => i.is_active && resolveDay(i.expected_day) > today && !matchedIncomeIds.has(i.id))
            .sort((a, b) => resolveDay(a.expected_day) - resolveDay(b.expected_day))[0];
          if (next) return next.amount;
          // Wrap to next month
          const nextMonth = incomes.filter((i) => i.is_active).sort((a, b) => resolveDay(a.expected_day) - resolveDay(b.expected_day))[0];
          return nextMonth?.amount ?? 0;
        })()}
        nextIncomeDate={(() => {
          const next = incomes
            .filter((i) => i.is_active && resolveDay(i.expected_day) > today && !matchedIncomeIds.has(i.id))
            .sort((a, b) => resolveDay(a.expected_day) - resolveDay(b.expected_day))[0];
          if (next) return `${resolveDay(next.expected_day)}.${now.getMonth() + 1}. – ${next.name}`;
          // Wrap to next month
          const nextMonth = incomes.filter((i) => i.is_active).sort((a, b) => resolveDay(a.expected_day) - resolveDay(b.expected_day))[0];
          if (!nextMonth) return "";
          const nextMonthNum = now.getMonth() + 2 > 12 ? 1 : now.getMonth() + 2;
          return `${resolveDay(nextMonth.expected_day)}.${nextMonthNum}. – ${nextMonth.name}`;
        })()}
        daysUntilIncome={(() => {
          const next = incomes
            .filter((i) => i.is_active && resolveDay(i.expected_day) > today && !matchedIncomeIds.has(i.id))
            .sort((a, b) => resolveDay(a.expected_day) - resolveDay(b.expected_day))[0];
          if (next) return resolveDay(next.expected_day) - today;
          // No more income this month — find earliest income in next month
          const allDays = incomes.filter((i) => i.is_active).map((i) => resolveDay(i.expected_day)).sort((a, b) => a - b);
          return allDays.length > 0 ? (daysInMonth - today) + allDays[0] : daysLeft;
        })()}
        projectedMonthEnd={projectedMonthEnd}
        todaySpentAll={todaySpentAll}
        todayRemaining={todayRemaining}
        monthIncome={status?.income ?? 0}
        monthExpenses={monthExpensesEstimate}
        trendPercent={trendPercent}
        budgetBreakdown={model.daily_budget.breakdown}
        streakProps={{ dailyBudget, todaySpent: todaySpentAll, discretionaryTarget: discretionaryTargetPerDay, spentByDate }}
      />

      <div className="page-grid-2">
        <SpendingHeatmap />
        <SpendingTrends trends={trendData} />
      </div>

      <div className="page-grid-2">
        <SpendingChart data={spendingData} />
        <CategoryBreakdown
          categories={categorySpending}
          total={totalCategorySpending}
        />
      </div>

      <div className="page-grid-2">
        <CashFlowChart data={cashFlowData} />
        <RecentTransactions transactions={recentTransactions} />
      </div>

      <NetWorth accounts={data.summary.accounts} />
    </div>
  );
}
