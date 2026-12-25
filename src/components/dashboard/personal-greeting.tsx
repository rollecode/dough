"use client";

import { useState, useEffect } from "react";
import { useLocale } from "@/lib/locale-context";
import { F } from "@/components/ui/f";

interface PersonalGreetingProps {
  todaySpentPersonal: number;
  todaySpentAll: number;
  dailyBudget: number;
  todayRemaining: number;
  suggestedForYou: number;
}

function valueStatus(value: number, budget: number): "good" | "tight" | "danger" {
  const ratio = value / budget;
  if (ratio > 0.5) return "good";
  if (ratio > 0.2) return "tight";
  return "danger";
}

export function PersonalGreeting({ todaySpentPersonal, todaySpentAll, dailyBudget, todayRemaining, suggestedForYou }: PersonalGreetingProps) {
  // null while the profile loads
  const [name, setName] = useState<string | null>(null);
  const { locale } = useLocale();

  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then((data) => {
      setName(data.profile?.display_name ?? "");
    }).catch((err) => {
      console.error("[personal-greeting] Profile load failed:", err);
      setName("");
    });
  }, []);

  if (name === "") return null;

  const loading = name === null;
  const shownName = name ?? "Name";

  const exceeded = todayRemaining <= 0;

  return (
    <div className="personal-greeting" aria-hidden={loading || undefined}>
      <p className={`personal-greeting-text ${loading ? "skeleton skeleton-text" : ""}`}>
        {locale === "fi" ? `Hei ${shownName}! ` : `Hi ${shownName}! `}
        {todaySpentPersonal > 0 ? (
          <>
            {locale === "fi" ? "Olet käyttänyt tänään " : "You spent "}
            <span className="personal-greeting-value" data-status={todaySpentPersonal > dailyBudget * 0.3 ? "danger" : todaySpentPersonal > dailyBudget * 0.15 ? "tight" : "good"}>
              <F v={todaySpentPersonal} />
            </span>
            {todaySpentAll > todaySpentPersonal && (
              <>
                {locale === "fi" ? ", perhe yhteensä " : ", household total "}
                <span className="personal-greeting-value" data-status={todaySpentAll > dailyBudget * 0.8 ? "danger" : todaySpentAll > dailyBudget * 0.5 ? "tight" : "good"}>
                  <F v={todaySpentAll} />
                </span>
              </>
            )}
            {". "}
          </>
        ) : todaySpentAll > 0 ? (
          <>
            {locale === "fi" ? "Perhe on käyttänyt tänään " : "Household spent "}
            <span className="personal-greeting-value" data-status={todaySpentAll > dailyBudget * 0.8 ? "danger" : todaySpentAll > dailyBudget * 0.5 ? "tight" : "good"}>
              <F v={todaySpentAll} />
            </span>
            {". "}
          </>
        ) : null}
        {exceeded
          ? <>
              {locale === "fi" ? "Päiväbudjetti ylittynyt " : "Daily budget exceeded by "}
              <span className="personal-greeting-exceeded"><F v={Math.abs(todayRemaining)} /></span>
              {locale === "fi" ? " verran. Huomenna parempi kulukuri sitten." : "."}
            </>
          : todaySpentAll > 0 ? <>
              {locale === "fi" ? "Jos et osta enää tänään mitään, säästöön jää " : "If you don't buy anything else today, you save "}
              <span className="personal-greeting-value" data-status="good">
                <F v={todayRemaining} />
              </span>
              {"."}
            </>
          : <>
              {locale === "fi" ? "Käytä mielellään alle " : "Preferably spend under "}
              <span className="personal-greeting-value" data-status={valueStatus(suggestedForYou, dailyBudget)}>
                <F v={suggestedForYou} />
              </span>
              {Math.abs(todayRemaining - suggestedForYou) > 1 && (
                <>
                  {locale === "fi" ? ", perheelle jäljellä " : ", household remaining "}
                  <span className="personal-greeting-value" data-status={valueStatus(todayRemaining, dailyBudget)}>
                    <F v={todayRemaining} />
                  </span>
                </>
              )}
              {"."}
            </>
        }
      </p>
    </div>
  );
}
