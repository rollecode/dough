"use client";

import { Card } from "@/components/ui/card";
import Link from "next/link";
import { ChartContainer } from "@/components/ui/chart-container";
import { longDate } from "@/lib/date-utils";
import { useLocale } from "@/lib/locale-context";
import { useTooltipTrigger } from "@/lib/use-tooltip-trigger";
import { useTouchTooltip } from "@/components/charts/use-touch-tooltip";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface SpendingChartProps {
  data: { date: string; day: string; spent: number; savingsTarget?: number }[];
}

export function SpendingChart({ data }: SpendingChartProps) {
  const { t, fmt, mask, locale } = useLocale();
  const tooltipTrigger = useTooltipTrigger();
  const tt = useTouchTooltip(data.length);

  function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ value: number; dataKey: string; payload: { day: string } }> }) {
    if (active && payload && payload.length) {
      const sorted = [...payload].sort((a, b) => (a.dataKey === "spent" ? -1 : 1) - (b.dataKey === "spent" ? -1 : 1));
      return (
        <div className="chart-tooltip">
          <p className="chart-tooltip-label">{longDate(payload[0].payload.day, locale)}</p>
          {sorted.map((entry, index) => (
            <p key={index} className="chart-tooltip-value">
              <span style={{ color: entry.dataKey === "spent" ? "var(--primary)" : "var(--positive)" }}>
                {entry.dataKey === "spent" ? t.dashboard.spent : t.dashboard.savingsTarget}:{" "}
                {fmt(entry.value)} €
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  }

  return (
    <Card className="spending-chart-card">
      <h3 className="spending-chart-title"><Link href="/transactions" className="card-title-link">{t.dashboard.spendingThisMonth}</Link></h3>
      <ChartContainer height={280}>
        <div {...tt.wrapperProps}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="spentGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--line)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--line)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="savingsTargetGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--positive)" stopOpacity={0.1} />
                <stop offset="100%" stopColor="var(--positive)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="date" interval="equidistantPreserveStart" minTickGap={16} tickMargin={8} tick={{ fill: "var(--muted-foreground)", fontSize: 16 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 16 }} tickLine={false} axisLine={false} tickFormatter={(v) => mask(`${Math.round(v)} €`)} width={64} />
            {tt.reporter}
            <Tooltip {...tt.tooltipProps} content={<CustomTooltip />} trigger={tooltipTrigger} />
            <Area isAnimationActive={false} type="monotone" dataKey="savingsTarget" stroke="var(--positive)" strokeWidth={2} strokeDasharray="4 4" strokeOpacity={0.5} fill="url(#savingsTargetGradient)" />
            <Area isAnimationActive={false} type="monotone" dataKey="spent" stroke="var(--line)" strokeWidth={3} fill="url(#spentGradient)" />
          </AreaChart>
        </ResponsiveContainer>
        </div>
      </ChartContainer>
    </Card>
  );
}
