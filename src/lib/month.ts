// Months as "YYYY-MM", the form the pages and the API share.

function toMonth(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function firstDay(month: string, offset = 0): Date {
  const [year, number] = month.split("-").map(Number);
  return new Date(year, number - 1 + offset, 1);
}

export function thisMonth(): string {
  return toMonth(new Date());
}

export function shiftMonth(month: string, offset: number): string {
  return toMonth(firstDay(month, offset));
}

export function monthName(month: string, locale: string): string {
  return firstDay(month).toLocaleDateString(locale === "fi" ? "fi" : "en", { month: "long" });
}
