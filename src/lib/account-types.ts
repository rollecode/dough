// YNAB has a type for each kind of loan, Dough's own loans are otherDebt. A credit card is an
// everyday account, not a loan.
const LOAN_TYPES = ["otherDebt", "otherLiability", "mortgage", "autoLoan", "studentLoan", "personalLoan", "medicalDebt"];

export const isLoan = (account: { type: string }) => LOAN_TYPES.includes(account.type);
