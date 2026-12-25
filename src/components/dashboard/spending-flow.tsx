"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { longDate } from "@/lib/date-utils";
import { useLocale } from "@/lib/locale-context";
import { useDashboardModel } from "@/lib/use-dashboard-model";
import { useTooltipTrigger } from "@/lib/use-tooltip-trigger";
import { bubbleWidth, BUBBLE_FONT_SIZE } from "@/lib/chart-bubble";
import { useTouchTooltip } from "@/components/charts/use-touch-tooltip";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";

// The slice of the dashboard model this chart draws: the same object /api/v1/dashboard gives the app.
function ratioToColor(r: number): string {
  // r = actual/target. Under 1.0 = good, over = bad
  // 0-0.95 green, 0.95-1.0 green→yellow, 1.0-1.03 yellow→red, 1.03+ red
  if (r <= 0.95) return "var(--positive)";
  if (r <= 1.03) return `color-mix(in oklab, var(--negative) ${Math.round(((r - 0.95) / 0.08) * 100)}%, var(--positive))`;
  return "var(--negative)";
}

export function SpendingFlow() {
  const { locale, fmt } = useLocale();
  const tooltipTrigger = useTooltipTrigger();
  // Drawn from the server's model rather than recomputed here: the page used to build this line
  // from its own copy of bills, accounts and transactions, and the phone read a different total.
  const model = useDashboardModel();

  const flow = model?.spending_flow.by_day ?? [];
  const daysInMonth = flow.length;
  const daysPassed = model?.today.day ?? 0;
  const dailyBudget = model?.daily_budget.amount ?? 0;

  const data = flow.map((d) => ({
    day: d.day,
    label: `${d.day}.`,
    date: `${model?.month}-${String(d.day).padStart(2, "0")}`,
    actual: d.spent ?? undefined,
    projected: d.projected ?? undefined,
    target: d.target > 0 ? Math.round(d.target) : undefined,
  }));

  const hasTarget = dailyBudget > 0;
  const lastActual = data[daysPassed - 1]?.actual || 0;
  const todayTarget = Math.round(flow[daysPassed - 1]?.target ?? 0);
  const todayDiff = todayTarget - lastActual;
  const todayRatio = todayTarget > 0 ? lastActual / todayTarget : 0;
  const ballColor = hasTarget ? ratioToColor(todayRatio) : "var(--line)";

  const gradientStops = data.filter((d) => d.actual !== undefined).map((d, i, arr) => {
    const pos = arr.length > 1 ? i / (arr.length - 1) : 0.5;
    const r = d.target ? (d.actual || 0) / d.target : 0;
    return { pos, color: ratioToColor(r) };
  });

  const bubbleLabel = hasTarget
    ? (todayDiff >= 0
      ? `${fmt(Math.abs(todayDiff))} € ${locale === "fi" ? "alle" : "under"}`
      : `${fmt(Math.abs(todayDiff))} € ${locale === "fi" ? "yli" : "over"}`)
    : `${fmt(lastActual)} € ${locale === "fi" ? "käytetty" : "spent"}`;

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const isEndOfMonth = daysInMonth - daysPassed < 11;

  const renderDotLabel = (props: any) => {
    const { viewBox } = props;
    if (!viewBox) return null;
    const { x, y } = viewBox;

    const bw = bubbleWidth(bubbleLabel);
    const bh = 28;
    const flipLeft = isEndOfMonth && typeof window !== "undefined" && window.innerWidth < 768;
    const bx = flipLeft ? x - bw + 4 : x + 8;
    const by = y - bh - 5;

    const tipPath = flipLeft
      ? `M${bx + bw - 2},${by + bh - 2} L${bx + bw - 9},${by + bh - 2} L${bx + bw - 2},${by + bh + 5} Z`
      : `M${bx + 2},${by + bh - 2} L${bx + 9},${by + bh - 2} L${bx + 2},${by + bh + 5} Z`;

    return (
      <g>
        <path d={tipPath} fill={ballColor} />
        <rect x={bx} y={by} width={bw} height={bh} rx={5} fill={ballColor} />
        <text
          x={bx + bw / 2}
          y={by + bh / 2 + 1}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="var(--on-status)"
          fontSize={BUBBLE_FONT_SIZE}
          fontWeight={600}
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {bubbleLabel}
        </text>
      </g>
    );
  };

  const tt = useTouchTooltip(data.length);

  if (model === undefined) {
    return (
      <div className="spending-flow">
        <Skeleton className="dashboard-skeleton-flow" />
      </div>
    );
  }

  return (
    <div className={`spending-flow ${daysPassed <= 1 ? "is-first-day" : ""}`}>
      <div className="spending-flow-chart" {...tt.handlers} style={{ touchAction: "pan-y" }}>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={data} margin={{ top: 44, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="flowLineGrad" x1="0" y1="0" x2="1" y2="0">
                {gradientStops.map((s, i) => (
                  <stop key={i} offset={`${Math.round(s.pos * 100)}%`} stopColor={s.color} />
                ))}
              </linearGradient>
            </defs>
            <XAxis dataKey="label" hide />
            <YAxis hide />
            {tt.reporter}
            <Tooltip
              {...tt.tooltipProps}
              trigger={tooltipTrigger}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const actual = payload.find((p) => p.dataKey === "actual" || p.dataKey === "projected");
                const targetEntry = payload.find((p) => p.dataKey === "target");
                const spentVal = Number(actual?.value || 0);
                const targetVal = Number(targetEntry?.value || 0);
                const diff = targetVal - spentVal;
                const diffColor = targetVal > 0 ? (diff >= 0 ? "var(--positive)" : "var(--negative)") : "var(--foreground)";
                const diffLabel = diff >= 0
                  ? `${fmt(Math.abs(diff))} € ${locale === "fi" ? "alle" : "under"}`
                  : `${fmt(Math.abs(diff))} € ${locale === "fi" ? "yli" : "over"}`;

                return (
                  <div className="chart-tooltip">
                    <p className="chart-tooltip-label">{longDate(payload[0].payload.date, locale)}</p>
                    {targetVal > 0 && <p className="chart-tooltip-value" style={{ color: diffColor }}>{diffLabel}</p>}
                    {actual && <p className="chart-tooltip-value" style={{ color: "var(--foreground)" }}>{locale === "fi" ? "Kulut tähän mennessä" : "Spent so far"}: {fmt(spentVal)} €</p>}
                    {targetEntry && <p className="chart-tooltip-value" style={{ color: "var(--positive)" }}>{locale === "fi" ? "Vakaa kulutus olisi" : "Stable spending would be"}: {fmt(targetVal)} €</p>}
                  </div>
                );
              }}
            />
            {hasTarget && (
              <Area isAnimationActive={false}
                type="monotone"
                dataKey="target"
                stroke="var(--positive)"
                strokeWidth={2}
                strokeDasharray="6 4"
                fill="none"
                dot={false}
                strokeOpacity={0.25}
              />
            )}
            <Area isAnimationActive={false}
              type="monotone"
              dataKey="projected"
              stroke="var(--muted-foreground)"
              strokeWidth={3}
              strokeDasharray="4 4"
              fill="none"
              dot={false}
              strokeOpacity={0.3}
            />
            <Area isAnimationActive={false}
              type="monotone"
              dataKey="actual"
              stroke="url(#flowLineGrad)"
              strokeWidth={5}
              fill="none"
              dot={false}
            />
            {daysPassed > 0 && (
              <ReferenceDot
                x={data[daysPassed - 1]?.label}
                y={lastActual}
                r={5}
                fill="var(--on-status)"
                stroke={ballColor}
                strokeWidth={4}
                label={renderDotLabel}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
