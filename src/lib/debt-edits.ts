export interface DebtFields {
  id: string;
  interestRate: number;
  minimumPayment: number;
  dueDay: number;
  originalAmount: number;
  edited?: string[]; // fields typed in since the last load
}

// What the debts page saves of one debt: only what was typed. The payment shown may come from the
// budget, and saving it back would fix the debt at that amount.
export function debtEdits(debt: DebtFields) {
  const typed = (field: keyof DebtFields) => (debt.edited?.includes(field) ? debt[field] : undefined);
  return {
    ynab_account_id: debt.id,
    interest_rate: typed("interestRate"),
    minimum_payment: typed("minimumPayment"),
    due_day: typed("dueDay"),
    original_amount: typed("originalAmount"),
  };
}
