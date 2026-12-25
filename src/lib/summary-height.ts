"use client";

import { useSyncExternalStore } from "react";

// The AI summary's length varies, so its last drawn height is kept to reserve the same space on
// the next load. 0 means there was no summary to show.
const STORAGE_KEY = "dough-summary-height";
const DEFAULT_HEIGHT = 160;

const noSubscription = () => () => {};

function readHeight(): number {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const height = Number(stored);
    return stored !== null && Number.isFinite(height) && height >= 0 ? height : DEFAULT_HEIGHT;
  } catch {
    return DEFAULT_HEIGHT;
  }
}

export function saveSummaryHeight(height: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(height));
  } catch (err) {
    console.warn("[ai-summary] Could not store the height:", err);
  }
}

export function useSummaryHeight(): number {
  return useSyncExternalStore(noSubscription, readHeight, () => DEFAULT_HEIGHT);
}
