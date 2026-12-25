"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useSummaryHeight } from "@/lib/summary-height";

const METRIC_CARDS = 6;

// Same order and heights as the dashboard, so nothing moves when the figures replace it.
export function DashboardSkeleton() {
  const summaryHeight = useSummaryHeight();

  return (
    <div className="page-stack">
      <Skeleton className="dashboard-skeleton-heading" />
      <Skeleton className="dashboard-skeleton-greeting" />
      <Skeleton className="dashboard-skeleton-flow" />
      {summaryHeight > 0 && <Skeleton style={{ height: summaryHeight }} />}
      <div className="daily-allowance-grid">
        <Skeleton className="dashboard-skeleton-hero" />
        {Array.from({ length: METRIC_CARDS }).map((_, i) => (
          <Skeleton className="dashboard-skeleton-card" key={i} />
        ))}
      </div>
      <Skeleton className="app-loading-block" />
    </div>
  );
}
