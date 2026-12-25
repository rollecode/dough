"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale } from "@/lib/locale-context";
import { monthName, shiftMonth, thisMonth } from "@/lib/month";

interface MonthNavProps {
  month: string;
  onChange: (month: string) => void;
}

// The name has a fixed width and "Today" sits on the year's row, so neither arrow moves.
export function MonthNav({ month, onChange }: MonthNavProps) {
  const { locale } = useLocale();

  return (
    <div className="month-nav">
      <button type="button" className="month-nav-arrow" onClick={() => onChange(shiftMonth(month, -1))} aria-label={locale === "fi" ? "Edellinen kuukausi" : "Previous month"}>
        <ChevronLeft />
      </button>
      <div className="month-nav-label">
        <span className="month-nav-name">{monthName(month, locale)}</span>
        <span className="month-nav-year">
          {month.slice(0, 4)}
          {month !== thisMonth() && (
            <button type="button" className="month-nav-today" onClick={() => onChange(thisMonth())}>
              {locale === "fi" ? "Tänään" : "Today"}
            </button>
          )}
        </span>
      </div>
      <button type="button" className="month-nav-arrow" onClick={() => onChange(shiftMonth(month, 1))} aria-label={locale === "fi" ? "Seuraava kuukausi" : "Next month"}>
        <ChevronRight />
      </button>
    </div>
  );
}
