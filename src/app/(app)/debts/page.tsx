"use client";

import { ASSUMED_MINIMUM, assumesPayment, calculatePayoff, type Payoff } from "@/lib/debt-payoff";
import { debtEdits } from "@/lib/debt-edits";
import { Fragment, useState, useEffect, useRef } from "react";
import { useLocale } from "@/lib/locale-context";
import { useTooltipTrigger } from "@/lib/use-tooltip-trigger";
import { useEvent } from "@/lib/use-events";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TrendingDown,
  Target,
  Calendar,
  Flame,
  Loader2,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Save,
  Check,
  GripVertical,
  Plus,
  ChevronDown,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ChartContainer } from "@/components/ui/chart-container";
import { formatDuration } from "@/lib/date-utils";
import { F } from "@/components/ui/f";
import { BudgetLinkControl } from "@/components/shared/budget-link-control";
import { AccountPayments, type AccountPayment } from "@/components/shared/account-payments";
import { DebtBreakdown } from "@/components/debts/debt-breakdown";

interface DebtData {
  id: string;
  name: string;
  balance: number;
  interestRate: number;
  minimumPayment: number;
  dueDay: number;
  monthlyTarget: number;
  monthlyPayment: number;
  originalAmount: number;
  suggestedOriginal: number;
  paidTotal: number;
  percentPaid: number;
  notes: string;
  isPriority: number;
  history?: { month: string; balance: number }[];
  payments?: AccountPayment[];
  edited?: (keyof DebtData)[]; // fields typed in since the last load
}

// One debt's actual balance history: a sparkline, or with axes when a row is opened.
function DebtSparkline({ data, uid, height = 56, detailed = false, tooltip = true }: { data: { month: string; balance: number }[]; uid: string; height?: number; detailed?: boolean; tooltip?: boolean }) {
  const { fmt, mask } = useLocale();
  const tooltipTrigger = useTooltipTrigger();
  return (
    <div className="debt-spark">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 4, right: detailed ? 4 : 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`debt-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--negative)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--negative)" stopOpacity={0} />
            </linearGradient>
          </defs>
          {detailed && (
            <>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="month" interval="equidistantPreserveStart" minTickGap={16} tickMargin={8} tick={{ fill: "var(--muted-foreground)", fontSize: 16 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 16 }} tickLine={false} axisLine={false} tickFormatter={(v) => mask(v >= 1000 ? `${(v / 1000).toFixed(1)}k €` : `${Math.round(v)} €`)} width="auto" />
            </>
          )}
          {tooltip && (
            <Tooltip
              trigger={tooltipTrigger}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="chart-tooltip">
                    <p className="chart-tooltip-label">{String(label)}</p>
                    <p className="chart-tooltip-value text-foreground">{fmt(Number(payload[0].value))} €</p>
                  </div>
                ) : null
              }
            />
          )}
          <Area isAnimationActive={false} type="monotone" dataKey="balance" stroke="var(--negative)" strokeWidth={2} fill={`url(#debt-${uid})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// The five figures of one debt and their save button, shared by the phone's cards and the
// desktop table's opened row.
function DebtFields({ debt, saving, onChange, onSave }: { debt: DebtData; saving: boolean; onChange: (field: keyof DebtData, value: number) => void; onSave: () => void }) {
  const { locale } = useLocale();
  return (
    <div className="list-edit-row">
      <div className="list-edit-field">
        <Label className="list-edit-label">{locale === "fi" ? "Alkup. €" : "Original €"}</Label>
        <Input
          type="number"
          step="1"
          value={debt.originalAmount || ""}
          onChange={(e) => onChange("originalAmount", parseFloat(e.target.value) || 0)}
          placeholder={debt.suggestedOriginal ? String(Math.round(debt.suggestedOriginal)) : "0"}
          className="list-edit-input"
        />
      </div>
      <div className="list-edit-field">
        <Label className="list-edit-label">{locale === "fi" ? "Saldo €" : "Balance €"}</Label>
        <Input
          type="number"
          step="1"
          value={debt.balance || ""}
          onChange={(e) => onChange("balance", parseFloat(e.target.value) || 0)}
          placeholder="0"
          className="list-edit-input"
        />
      </div>
      <div className="list-edit-field">
        <Label className="list-edit-label">{locale === "fi" ? "Korko %" : "Interest %"}</Label>
        <Input
          type="number"
          step="0.1"
          value={debt.interestRate || ""}
          onChange={(e) => onChange("interestRate", parseFloat(e.target.value) || 0)}
          placeholder="0"
          className="list-edit-input"
        />
      </div>
      <div className="list-edit-field">
        <Label className="list-edit-label">{locale === "fi" ? "Kk-maksu €" : "Monthly €"}</Label>
        <Input
          type="number"
          step="1"
          value={debt.minimumPayment || ""}
          onChange={(e) => onChange("minimumPayment", parseFloat(e.target.value) || 0)}
          placeholder={debt.monthlyTarget ? String(debt.monthlyTarget) : "0"}
          className="list-edit-input"
        />
      </div>
      <div className="list-edit-field">
        <Label className="list-edit-label">{locale === "fi" ? "Eräpv" : "Due day"}</Label>
        <Input
          type="number"
          step="1"
          min="0"
          max="31"
          value={debt.dueDay || ""}
          onChange={(e) => onChange("dueDay", parseInt(e.target.value) || 0)}
          placeholder="0"
          className="list-edit-input"
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={onSave}
      >
        {saving ? <Check /> : <Save />}
      </Button>
    </div>
  );
}

export default function DebtsPage() {
  const { t, locale, fmt, mask } = useLocale();
  const tooltipTrigger = useTooltipTrigger();
  const [debts, setDebts] = useState<DebtData[]>([]);
  const [loading, setLoading] = useState(true);
  const [extraPayment, setExtraPayment] = useState(50);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiHidden, setAiHidden] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [openDebt, setOpenDebt] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const addFormRef = useRef<HTMLFormElement>(null);

  const loadDebts = () => {
    fetch("/api/debts").then((r) => r.json()).then((data) => { if (data.debts) setDebts(data.debts); }).catch(() => {});
  };

  useEvent("data:updated", () => {
    if (!debts.some((d) => d.edited)) {
      loadDebts();
    }
  });

  const handleAddDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = addFormRef.current;
    if (!form) return;
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    if (!name) return;
    const balance = Math.abs(parseFloat(String(fd.get("balance") || "0").replace(",", ".")) || 0);
    const interest = parseFloat(String(fd.get("interest") || "0").replace(",", ".")) || 0;
    const payment = parseFloat(String(fd.get("payment") || "0").replace(",", ".")) || 0;
    try {
      const res = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type: "otherDebt", balance: -balance }),
      });
      const j = await res.json();
      if (res.ok && j.id && (interest || payment)) {
        await fetch("/api/debts", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ynab_account_id: j.id, interest_rate: interest, minimum_payment: payment }),
        });
      }
      form.reset();
      setAddOpen(false);
      loadDebts();
    } catch (err) {
      console.error("[debts] Add error:", err);
    }
  };

  useEffect(() => {
    console.debug("[debts] Loading debts");
    fetch("/api/debts")
      .then((r) => r.json())
      .then((data) => {
        if (data.debts) {
          console.info("[debts] Loaded", data.debts.length, "debts");
          setDebts(data.debts);
        }
      })
      .catch((err) => console.error("[debts] Load error:", err))
      .finally(() => setLoading(false));

    // Honor household AI-summaries off-switch and load cached suggestion if not disabled
    fetch("/api/household")
      .then((r) => r.json())
      .then((h) => {
        if (h.settings?.ai_summaries_disabled === "1") {
          setAiHidden(true);
          return;
        }
        return fetch("/api/debts/suggestion?cache_only=1")
          .then((r) => r.json())
          .then((data) => {
            if (data.disabled) { setAiHidden(true); return; }
            if (data.suggestion) {
              console.info("[debts] Loaded cached AI suggestion");
              setAiSuggestion(data.suggestion);
            }
          });
      })
      .catch(() => {});
  }, []);

  const fetchAiSuggestion = () => {
    setAiLoading(true);
    setAiSuggestion(null);
    console.info("[debts] Fetching AI suggestion");
    fetch("/api/debts/suggestion?refresh=1")
      .then((r) => r.json())
      .then((data) => {
        if (data.suggestion) setAiSuggestion(data.suggestion);
      })
      .catch((err) => console.error("[debts] AI suggestion error:", err))
      .finally(() => setAiLoading(false));
  };

  const saveOverride = async (debt: DebtData) => {
    setSaving(debt.id);
    console.info("[debts] Saving override for", debt.name);
    try {
      // The owed balance is only sent when it was typed in: a payment may have moved it since the load.
      if (debt.edited?.includes("balance")) {
        await fetch("/api/accounts", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: debt.id, balance: -Math.abs(debt.balance) }),
        });
      }
      await fetch("/api/debts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(debtEdits(debt)),
      });
      loadDebts(); // a changed balance adds an adjustment to the payments list
    } catch (err) {
      console.error("[debts] Save error:", err);
    } finally {
      setTimeout(() => setSaving(null), 1000);
    }
  };

  const handleDragStart = (idx: number) => { setDragIdx(idx); };
  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    const reordered = [...debts];
    const [moved] = reordered.splice(dragIdx, 1);
    reordered.splice(idx, 0, moved);
    setDebts(reordered);
    setDragIdx(idx);
  };
  const handleDragEnd = () => {
    setDragIdx(null);
    const order = debts.map((d) => d.id);
    fetch("/api/debts", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order }) }).catch(() => {});
    console.info("[debts] Saved new order");
  };

  const updateDebt = (id: string, field: keyof DebtData, value: number) => {
    setDebts((prev) => prev.map((d) => d.id === id ? { ...d, [field]: value, edited: [...(d.edited ?? []), field] } : d));
  };

  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
  const allPayments = debts
    .flatMap((d) => (d.payments ?? []).map((p) => ({ ...p, id: `${d.id}:${p.id}`, account: d.name })))
    .sort((a, b) => b.date.localeCompare(a.date));
  const totalMonthly = debts.reduce((s, d) => s + (d.minimumPayment || d.monthlyTarget), 0);

  const snowball = calculatePayoff(debts, extraPayment, (a, b) => a.balance - b.balance, locale);
  const atCurrentPayments = calculatePayoff(debts, 0, (a, b) => a.balance - b.balance);
  const avalanche = calculatePayoff(debts, extraPayment, (a, b) => b.interestRate - a.interestRate, locale);
  const payoffTime = (payoff: Payoff) =>
    payoff.cleared ? formatDuration(payoff.months, locale) : locale === "fi" ? "Yli 10 vuotta" : "Over 10 years";

  const assumed = !assumesPayment(debts)
    ? ""
    : locale === "fi"
    ? `Oletuksena ${ASSUMED_MINIMUM} €/kk veloille, joille ei ole asetettu maksua`
    : `Assumes ${ASSUMED_MINIMUM} €/month for debts with no payment set`;
  // The payoff plans also count the extra payment typed above them.
  const extraNote = !(extraPayment > 0) ? "" : locale === "fi" ? `, ja lisäksi ${extraPayment} €/kk` : `, plus the extra ${extraPayment} €/month`;

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 className="page-loading-spinner animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <h1 className="page-heading">{t.debts.title}</h1>
          <p className="page-subtitle">{t.debts.subtitle}</p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="icon-sm" />
          {locale === "fi" ? "Lisää velka" : "Add debt"}
        </Button>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{locale === "fi" ? "Uusi velka" : "New debt"}</DialogTitle></DialogHeader>
          <form ref={addFormRef} onSubmit={handleAddDebt} className="form-stack">
            <div className="form-field">
              <Label>{locale === "fi" ? "Nimi" : "Name"}</Label>
              <Input name="name" required autoComplete="off" />
            </div>
            <div className="form-grid-2">
              <div className="form-field">
                <Label>{locale === "fi" ? "Velkaa (€)" : "Amount owed (€)"}</Label>
                <Input name="balance" type="text" inputMode="decimal" placeholder="0.00" autoComplete="off" />
              </div>
              <div className="form-field">
                <Label>{locale === "fi" ? "Korko %" : "Interest %"}</Label>
                <Input name="interest" type="text" inputMode="decimal" placeholder="0" autoComplete="off" />
              </div>
            </div>
            <div className="form-field">
              <Label>{locale === "fi" ? "Kuukausimaksu (€)" : "Monthly payment (€)"}</Label>
              <Input name="payment" type="text" inputMode="decimal" placeholder="0" autoComplete="off" />
            </div>
            <Button type="submit">{locale === "fi" ? "Lisää" : "Add"}</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Summary cards */}
      <div className="page-grid-3-sm">
        <Card className="metric-card">
          <div className="metric-card-row">
            <div className="metric-card-icon" data-color="negative">
              <TrendingDown />
            </div>
            <div>
              <p className="metric-card-label">{t.debts.totalDebt}</p>
              <p className="metric-card-value"><F v={totalDebt} /></p>
            </div>
          </div>
        </Card>
        <Card className="metric-card">
          <div className="metric-card-row">
            <div className="metric-card-icon" data-color="primary">
              <Target />
            </div>
            <div>
              <p className="metric-card-label">{locale === "fi" ? "Kuukausimaksut" : "Monthly payments"}</p>
              <p className="metric-card-value"><F v={totalMonthly} /></p>
            </div>
          </div>
        </Card>
        <Card className="metric-card">
          <div className="metric-card-row">
            <div className="metric-card-icon" data-color="chart-3">
              <Calendar />
            </div>
            <div>
              <p className="metric-card-label">{t.debts.debtFreeIn}</p>
              <p className="metric-card-value">{payoffTime(atCurrentPayments)}</p>
              {assumed && <p className="metric-card-note">{assumed}</p>}
            </div>
          </div>
        </Card>
      </div>

      {/* Debt breakdown */}
      {debts.length > 0 && (
        <DebtBreakdown
          debts={debts.map((d) => ({
            id: d.id,
            name: d.name,
            balance: d.balance,
            paidThisMonth: d.monthlyPayment || 0,
            percentPaid: d.percentPaid || 0,
            effectiveOriginal: d.originalAmount > 0 ? d.originalAmount : d.suggestedOriginal,
          }))}
          debtFreeMonths={atCurrentPayments.cleared ? atCurrentPayments.months : 0}
          assumed={assumed}
        />
      )}

      {/* AI suggestion */}
      {!aiHidden && (
      <Card className="ai-summary-card">
        <div className="ai-summary-header">
          <div className="ai-summary-icon"><Sparkles /></div>
          <div className="ai-summary-actions">
            <button type="button" className="ai-summary-refresh" onClick={fetchAiSuggestion} disabled={aiLoading}>
              <RefreshCw className={aiLoading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
        {aiLoading ? (
          <div className="typing-dots"><span /><span /><span /></div>
        ) : aiSuggestion ? (
          <p className="ai-summary-text">{aiSuggestion}</p>
        ) : (
          <p className="ai-summary-text page-subtitle">
            {locale === "fi" ? "Hae AI-suositus velkojesi maksustrategiasta." : "Get AI suggestion for your debt payoff strategy."}
          </p>
        )}
      </Card>
      )}

      {/* Debt list with editable fields */}
      {debts.length > 0 && (
        <Card className="list-card debt-edit-grid row-cards">
          {debts.map((debt, idx) => (
            <div key={debt.id} className="edit-item" draggable onDragStart={() => handleDragStart(idx)} onDragOver={(e) => handleDragOver(e, idx)} onDragEnd={handleDragEnd}>
              <div className="edit-item-header">
                <div>
                  <div className="list-item-name-row">
                    <p className="edit-item-name">{debt.name}</p>
                    <button type="button" className={`priority-toggle ${debt.isPriority ? "is-priority" : ""}`} onClick={async (e) => { e.stopPropagation(); await fetch("/api/debts", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ynab_account_id: debt.id, is_priority: debt.isPriority ? 0 : 1 }) }); setDebts((prev) => prev.map((d) => d.id === debt.id ? { ...d, isPriority: debt.isPriority ? 0 : 1 } : d)); }} title={locale === "fi" ? (debt.isPriority ? "Pakollinen" : "Merkitse pakolliseksi") : (debt.isPriority ? "Must-pay" : "Mark as must-pay")}>
                      <AlertCircle />
                    </button>
                  </div>
                  {debt.monthlyPayment > 0 && (
                    <p className="edit-item-meta">
                      {locale === "fi" ? "Maksettu tässä kuussa" : "Paid this month"}: <F v={debt.monthlyPayment} />
                    </p>
                  )}
                </div>
                <div className="edit-item-right">
                  <p className="edit-item-amount"><F v={debt.balance} /></p>
                </div>
                <GripVertical className="drag-handle" />
              </div>
              {debt.percentPaid > 0 && (
                <div className="debt-progress-row">
                  <Progress value={debt.percentPaid} className="debt-progress" />
                  <span className="debt-progress-label">
                    {mask(`${debt.percentPaid} %`)} {locale === "fi" ? "maksettu" : "paid"} · {locale === "fi" ? "alkup." : "orig."} <F v={debt.originalAmount > 0 ? debt.originalAmount : debt.suggestedOriginal} />
                  </span>
                </div>
              )}
              {debt.history && debt.history.length > 1 && (
                <DebtSparkline data={debt.history} uid={debt.id.replace(/[^a-zA-Z0-9]/g, "")} />
              )}
              <DebtFields debt={debt} saving={saving === debt.id} onChange={(f, v) => updateDebt(debt.id, f, v)} onSave={() => saveOverride(debt)} />
              <BudgetLinkControl linkType="debt_account" targetId={debt.id} />
              <AccountPayments payments={debt.payments} />
            </div>
          ))}
        </Card>
      )}

      {/* Desktop: one line per debt; the arrow opens the row's chart and fields */}
      {debts.length > 0 && (
        <Card className="list-card row-table-card">
          <div className="row-table-scroll">
          <table className="row-table">
            <thead>
              <tr>
                <th aria-hidden="true" />
                <th>{locale === "fi" ? "Velka" : "Debt"}</th>
                <th className="is-num">{locale === "fi" ? "Saldo" : "Balance"}</th>
                <th>{locale === "fi" ? "Maksettu" : "Paid"}</th>
                <th className="is-num">{locale === "fi" ? "Kk-maksu" : "Monthly"}</th>
                <th>{locale === "fi" ? "Eräpv" : "Due day"}</th>
                <th className="is-num">{locale === "fi" ? "Korko" : "Interest"}</th>
                <th className="row-cell-trend">{locale === "fi" ? "Kehitys" : "Trend"}</th>
                <th aria-hidden="true" />
              </tr>
            </thead>
            <tbody>
              {debts.map((debt, idx) => {
                const isOpen = openDebt === debt.id;
                const toggle = () => setOpenDebt(isOpen ? null : debt.id);
                return (
                  <Fragment key={debt.id}>
                    <tr className={`row-table-row ${isOpen ? "is-open" : ""}`} draggable onDragStart={() => handleDragStart(idx)} onDragOver={(e) => handleDragOver(e, idx)} onDragEnd={handleDragEnd} onClick={toggle}>
                      <td className="row-cell-grip"><GripVertical className="drag-handle" /></td>
                      <td>
                        <div className="list-item-name-row">
                          <span className="row-table-name">{debt.name}</span>
                          <button type="button" className={`priority-toggle ${debt.isPriority ? "is-priority" : ""}`} onClick={async (e) => { e.stopPropagation(); await fetch("/api/debts", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ynab_account_id: debt.id, is_priority: debt.isPriority ? 0 : 1 }) }); setDebts((prev) => prev.map((d) => d.id === debt.id ? { ...d, isPriority: debt.isPriority ? 0 : 1 } : d)); }} title={locale === "fi" ? (debt.isPriority ? "Pakollinen" : "Merkitse pakolliseksi") : (debt.isPriority ? "Must-pay" : "Mark as must-pay")}>
                            <AlertCircle />
                          </button>
                        </div>
                        {debt.monthlyPayment > 0 && (
                          <p className="edit-item-meta">{locale === "fi" ? "Maksettu tässä kuussa" : "Paid this month"}: <F v={debt.monthlyPayment} /></p>
                        )}
                      </td>
                      <td className="is-num row-cell-amount"><F v={debt.balance} /></td>
                      <td className="debt-cell-paid">
                        {debt.percentPaid > 0 && (
                          <>
                            <Progress value={debt.percentPaid} className="debt-progress" />
                            <span className="debt-progress-label">{mask(`${debt.percentPaid} %`)} · <F v={debt.originalAmount > 0 ? debt.originalAmount : debt.suggestedOriginal} /></span>
                          </>
                        )}
                      </td>
                      <td className="is-num">{debt.minimumPayment > 0 ? <F v={debt.minimumPayment} /> : "–"}</td>
                      <td>{debt.dueDay > 0 ? `${debt.dueDay}.` : "–"}</td>
                      <td className="is-num">{mask(`${debt.interestRate || 0} %`)}</td>
                      <td className="row-cell-trend">
                        {debt.history && debt.history.length > 1 && (
                          <DebtSparkline data={debt.history} uid={`row-${debt.id.replace(/[^a-zA-Z0-9]/g, "")}`} height={32} tooltip={false} />
                        )}
                      </td>
                      <td className="row-cell-toggle">
                        <button type="button" className="row-expand" aria-expanded={isOpen} aria-label={locale === "fi" ? (isOpen ? "Piilota kaavio ja tiedot" : "Näytä kaavio ja tiedot") : (isOpen ? "Hide chart and details" : "Show chart and details")} onClick={(e) => { e.stopPropagation(); toggle(); }}>
                          <ChevronDown />
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="row-table-detail">
                        <td colSpan={9}>
                          <div className="row-detail">
                            {debt.history && debt.history.length > 1 && (
                              <DebtSparkline data={debt.history} uid={`big-${debt.id.replace(/[^a-zA-Z0-9]/g, "")}`} height={220} detailed />
                            )}
                            <div className="row-detail-edit">
                              <DebtFields debt={debt} saving={saving === debt.id} onChange={(f, v) => updateDebt(debt.id, f, v)} onSave={() => saveOverride(debt)} />
                              <BudgetLinkControl linkType="debt_account" targetId={debt.id} />
                              <AccountPayments payments={debt.payments} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          </div>
        </Card>
      )}

      {/* Every debt's payments in one list, newest first */}
      {allPayments.length > 0 && (
        <Card className="metric-card">
          <AccountPayments payments={allPayments} open />
        </Card>
      )}

      {/* Payoff strategy */}
      {debts.length > 0 && (
        <div className="form-stack">
          <div className="payoff-header">
            <h2 className="payoff-title">{t.debts.payoffStrategy}</h2>
            <div className="form-row">
              <Label className="payoff-extra-label">{t.debts.extraMonthly}</Label>
              <Input
                type="number"
                value={extraPayment}
                onChange={(e) => setExtraPayment(Number(e.target.value))}
                className="payoff-extra-input"
              />
            </div>
          </div>

          <Tabs defaultValue="snowball">
            <TabsList>
              <TabsTrigger value="snowball">
                <Flame className="tabs-trigger-icon" />
                {t.debts.snowball}
              </TabsTrigger>
              <TabsTrigger value="avalanche">
                <TrendingDown className="tabs-trigger-icon" />
                {t.debts.avalanche}
              </TabsTrigger>
            </TabsList>

            {[
              { key: "snowball", data: snowball, desc: t.debts.snowballDesc },
              { key: "avalanche", data: avalanche, desc: t.debts.avalancheDesc },
            ].map(({ key, data, desc }) => (
              <TabsContent key={key} value={key}>
                <Card className="metric-card">
                  <p className="payoff-desc">{assumed ? `${desc}. ${assumed}${extraNote}.` : desc}</p>
                  <div className="payoff-stats">
                    <div>
                      <span className="payoff-stats-label">{t.debts.debtFree} </span>
                      <span className="payoff-stats-value">{payoffTime(data)}</span>
                    </div>
                    <div>
                      <span className="payoff-stats-label">{t.debts.totalInterest} </span>
                      <span className="payoff-stats-value" data-color="negative">{data.cleared ? <F v={data.totalInterest} /> : "-"}</span>
                    </div>
                  </div>
                  {data.timeline.length > 1 && (
                    <ChartContainer height={250}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.timeline} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id={`${key}Grad`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="var(--negative)" stopOpacity={0.3} />
                              <stop offset="100%" stopColor="var(--negative)" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                          <XAxis dataKey="month" interval="equidistantPreserveStart" minTickGap={16} tickMargin={8} tick={{ fill: "var(--muted-foreground)", fontSize: 16 }} tickLine={false} axisLine={false} />
                          <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 16 }} tickLine={false} axisLine={false} tickFormatter={(v) => mask(v >= 1000 ? `${String(+(v / 1000).toFixed(1)).replace(".", ",")}k €` : `${Math.round(v)} €`)} width="auto" />
                          <Tooltip
                            trigger={tooltipTrigger}
                            content={({ active, payload, label }) =>
                              active && payload?.length ? (
                                <div className="chart-tooltip">
                                  <p className="chart-tooltip-label">{label}</p>
                                  <p className="chart-tooltip-value text-foreground">{fmt(Number(payload[0].value))} €</p>
                                </div>
                              ) : null
                            }
                          />
                          <Area isAnimationActive={false} type="monotone" dataKey="total" stroke="var(--negative)" strokeWidth={3} fill={`url(#${key}Grad)`} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  )}
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      )}
    </div>
  );
}

