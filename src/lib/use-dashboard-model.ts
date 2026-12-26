"use client";

import { useEffect, useState } from "react";
import { useEvent } from "@/lib/use-events";
import type { DashboardModel } from "@/lib/dashboard-model";

// The dashboard page, its pace line and the savings streak draw from the model the app reads. One
// in-flight request is shared between them, and a later mount asks again.
let cached: Promise<DashboardModel | null> | null = null;

function load(): Promise<DashboardModel | null> {
  if (!cached) {
    cached = fetch("/api/dashboard-model")
      .then((r) => (r.ok ? r.json() : null))
      .catch((err) => {
        console.error("[dashboard-model] Load error:", err);
        return null;
      })
      .finally(() => { cached = null; });
  }
  return cached;
}

// undefined while loading, null when the request failed.
export function useDashboardModel(): DashboardModel | null | undefined {
  const [model, setModel] = useState<DashboardModel | null>();

  useEffect(() => {
    let alive = true;
    // A failed refetch keeps the figures already shown.
    const refresh = () => load().then((m) => { if (alive) setModel((shown) => m ?? shown ?? null); });
    const onVisible = () => { if (!document.hidden) refresh(); };
    refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEvent("data:updated", () => {
    cached = null;
    load().then((m) => setModel((shown) => m ?? shown ?? null));
  });

  return model;
}
