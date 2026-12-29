// The reference the api. host renders. Kept as data so the page stays a layout and one endpoint is
// described in one place. Every entry here mirrors a route under src/app/api/v1.

export interface Field {
  name: string;
  type: string;
  required?: boolean;
  description: string;
}

export interface Endpoint {
  method: "GET" | "POST";
  path: string;
  scope: "read" | "write";
  summary: string;
  localOnly?: boolean;
  params?: Field[];
  body?: Field[];
}

export interface Section {
  id: string;
  title: string;
  intro: string;
  endpoints: Endpoint[];
}

const MONTH: Field = {
  name: "month",
  type: "YYYY-MM",
  description: "Defaults to the current month in the server's timezone.",
};

export const SECTIONS: Section[] = [
  {
    id: "overview",
    title: "Overview",
    intro: "The two calls that answer how things stand, without walking every account.",
    endpoints: [
      {
        method: "GET",
        path: "/summary",
        scope: "read",
        summary:
          "Total balance, and the month's income, budgeted, activity and Ready to Assign. The first call an assistant reaches for.",
        params: [MONTH],
      },
      {
        method: "GET",
        path: "/net-worth",
        scope: "read",
        summary: "Net worth by kind (checking, savings, investments, debts) plus the saved snapshot history.",
      },
      {
        method: "GET",
        path: "/daily-report",
        scope: "read",
        summary:
          "The end-of-day report: how a day went against its budget, written by the AI on first ask and kept. date= defaults to today from 18:00 and yesterday before it; locale= is en or fi. disabled is true when the household has turned it off.",
      },
      {
        method: "POST",
        path: "/daily-report",
        scope: "write",
        summary:
          "Writes the report anew, for when that day's transactions arrived after it was written. Body: { date?, locale? }. Answers 500 with { error } when the AI cannot write it.",
      },
      {
        method: "GET",
        path: "/ai-status",
        scope: "read",
        summary:
          "Each AI service (Dougie, receipts, categorizing, summaries) with its provider and model, its state (ok, failing with the last error, or off) and the share of this month's AI allowance used, null when unlimited.",
      },
    ],
  },
  {
    id: "dashboard",
    title: "Dashboard",
    intro:
      "Everything the dashboard shows, in one call: the daily budget and the reason behind it, what is left today, the obligations ahead, the charts and the month's figures. Computed by the same module the web dashboard reads, so two clients looking at one instance cannot disagree.",
    endpoints: [
      {
        method: "GET",
        path: "/dashboard",
        scope: "read",
        summary:
          "The whole dashboard model: daily budget with its breakdown and notice, today's spending and what is left, upcoming bills and income, spending flow against pace, categories, streak, trends, cash flow, recent transactions and net worth.",
      },
    ],
  },
  {
    id: "accounts",
    title: "Accounts",
    intro:
      "Balances as the app sees them. budget_excluded marks accounts left out of the spendable-balance figure, so a client can show the same number the UI does.",
    endpoints: [
      {
        method: "GET",
        path: "/accounts",
        scope: "read",
        summary: "Every open account with its balance.",
        params: [
          { name: "include_closed", type: "1", description: "Also return closed accounts." },
        ],
      },
      {
        method: "POST",
        path: "/accounts/create",
        scope: "write",
        summary: "Add a manual account.",
        body: [
          { name: "name", type: "string", required: true, description: "What the account is called." },
          { name: "type", type: "string", description: "checking, savings, otherAsset or otherDebt. Defaults to checking." },
          { name: "balance", type: "number", description: "Starting balance. cleared_balance in reads always equals balance." },
          { name: "on_budget", type: "boolean", description: "Defaults to false for otherAsset and otherDebt, to true for other types." },
        ],
      },
      {
        method: "POST",
        path: "/accounts/update",
        scope: "write",
        summary:
          "Edit an account. Only the fields sent change. Setting balance records a reconciliation transaction, so history keeps adding up.",
        body: [
          { name: "id", type: "string", required: true, description: "Account id." },
          { name: "name", type: "string", description: "" },
          { name: "type", type: "string", description: "" },
          { name: "balance", type: "number", description: "" },
          { name: "on_budget", type: "boolean", description: "" },
          { name: "closed", type: "boolean", description: "" },
          { name: "sort_order", type: "number", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/accounts/delete",
        scope: "write",
        summary: "Manual accounts are removed. Synced accounts are closed instead, because their history is not ours to drop.",
        body: [{ name: "id", type: "string", required: true, description: "Account id." }],
      },
      {
        method: "POST",
        path: "/accounts/reorder",
        scope: "write",
        summary: "Set the order accounts are listed in.",
        body: [{ name: "order", type: "string[]", required: true, description: "Account ids, in the order wanted." }],
      },
    ],
  },
  {
    id: "budget-links",
    title: "Budget links",
    intro:
      "Which budget category a bill, subscription, savings goal, debt or investment is linked to. Linking is set from the item's side, as the web's editors do.",
    endpoints: [
      {
        method: "GET",
        path: "/budget-links",
        scope: "read",
        summary: "The category an item is linked to, or null.",
        params: [
          { name: "type", type: "string", required: true, description: "bill, subscription, savings_goal, debt_account or investment_account." },
          { name: "id", type: "string", required: true, description: "The item's id." },
        ],
      },
      {
        method: "POST",
        path: "/budget-links",
        scope: "write",
        summary: "Link an item to a category, or unlink it.",
        body: [
          { name: "type", type: "string", required: true, description: "As above." },
          { name: "id", type: "string", required: true, description: "The item's id." },
          { name: "category_id", type: "number | null", required: true, description: "The category, or null to unlink." },
        ],
      },
    ],
  },
  {
    id: "transactions",
    title: "Transactions",
    intro:
      "The ledger. Writes here are local mode only: in YNAB mode transactions belong to YNAB and must be edited there.",
    endpoints: [
      {
        method: "GET",
        path: "/payees",
        scope: "read",
        summary:
          "The payees this household uses, most used first, each with the category it is usually filed under, the account it is usually paid from, what it last cost and its last description. A client can complete an entry from this without asking again, and it keeps working offline. The category is stated only when the history agrees, so an inconsistently filed payee gets none rather than a wrong guess.",
        params: [{ name: "limit", type: "number", description: "1 to 1000, default 300." }],
      },
      {
        method: "GET",
        path: "/payees/merge-suggestions",
        scope: "read",
        summary:
          "Payees that look like one merchant written several ways, as groups of { into, from }, proposed by the quick AI model from the 300 most used payees. Asking merges nothing.",
      },
      {
        method: "POST",
        path: "/payees/merge",
        scope: "write",
        summary: "Rename every transaction under the names in from to into. A rename is a merge of one name. Local mode only.",
        body: [
          { name: "from", type: "string[]", required: true, description: "The payee names to replace." },
          { name: "into", type: "string", required: true, description: "The name they all take." },
        ],
      },
      {
        method: "GET",
        path: "/transactions",
        scope: "read",
        summary: "Transactions newest first.",
        params: [
          MONTH,
          { name: "account_id", type: "string", description: "One account." },
          { name: "category", type: "string", description: "Exact category name." },
          { name: "q", type: "string", description: "Search payee, category, memo, account name, or the amount when a number (12,50 or 12.50)." },
          { name: "limit", type: "number", description: "1 to 500, default 50." },
        ],
      },
      {
        method: "POST",
        path: "/transactions/create",
        scope: "write",
        localOnly: true,
        summary:
          "Add a transaction and apply its balance effect. Meant for rows the bank import has not seen yet, most of all pending card holds.",
        body: [
          { name: "account_id", type: "string", required: true, description: "Which account it hits." },
          { name: "amount", type: "number", required: true, description: "The absolute value; inflow decides the direction." },
          { name: "inflow", type: "boolean", description: "Defaults to false, money out." },
          { name: "date", type: "YYYY-MM-DD", description: "Defaults to today." },
          { name: "payee_name", type: "string", description: "" },
          { name: "memo", type: "string", description: "" },
          { name: "category", type: "string", description: "Category name." },
          { name: "cleared", type: "string", description: "" },
          {
            name: "transfer_account_id",
            type: "string",
            description: "With category \"Internal transfer\", creates the counterpart leg.",
          },
        ],
      },
      {
        method: "POST",
        path: "/transactions/update",
        scope: "write",
        localOnly: true,
        summary: "Patch one transaction. Only the fields sent change. On a split one, amount and category change the part sent and the other fields change all parts; the first part's id with the whole amount and a category undoes the split.",
        body: [
          { name: "transaction_id", type: "string", required: true, description: "The id the read endpoints return." },
          { name: "amount", type: "number", description: "Absolute value; inflow true stores it positive." },
          { name: "inflow", type: "boolean", description: "" },
          { name: "payee_name", type: "string", description: "" },
          { name: "memo", type: "string", description: "" },
          { name: "account_id", type: "string", description: "" },
          { name: "date", type: "YYYY-MM-DD", description: "" },
          { name: "category", type: "string", description: "" },
          {
            name: "transfer_account_id",
            type: "string",
            description: "Fixes a misrouted transfer and maintains the opposite leg.",
          },
        ],
      },
      {
        method: "POST",
        path: "/transactions/delete",
        scope: "write",
        localOnly: true,
        summary: "Remove a transaction, split siblings included, and reverse its balance effect.",
        body: [{ name: "transaction_id", type: "string", required: true, description: "" }],
      },
    ],
  },
  {
    id: "chat",
    title: "Chat",
    intro: "Dougie, the household's shared conversation. Everyone in the household sees every question and answer.",
    endpoints: [
      {
        method: "GET",
        path: "/chat",
        scope: "read",
        summary:
          "The shared conversation, oldest first. Each message has id, role (user or assistant), content, created_at, sender (who asked, empty for Dougie) and mine (asked by this key's user). me is this key's user id.",
        params: [{ name: "limit", type: "number", description: "How many of the newest messages, 1 to 200. Default 50." }],
      },
      {
        method: "POST",
        path: "/chat",
        scope: "write",
        summary: "Ask Dougie. The question and the answer are both kept and sent live to everyone in the household. Answers { message }.",
        body: [{ name: "messages", type: "array", required: true, description: "The conversation as { role, content } turns, the question last." }],
      },
      {
        method: "POST",
        path: "/chat/typing",
        scope: "write",
        summary: "Show or clear \"is typing\" for the others in the household.",
        body: [{ name: "typing", type: "boolean", required: true, description: "true while writing, false when done." }],
      },
      {
        method: "GET",
        path: "/events",
        scope: "read",
        summary:
          "A Server-Sent Events stream of what happens in the household: chat:message { id, role, content, sender, userId }, chat:typing { userId, name, typing }, chat:reaction, data:updated and sync:complete. A comment line arrives every 15 seconds to keep the connection open.",
      },
    ],
  },
  {
    id: "budget",
    title: "Budget",
    intro:
      "Envelope budgeting: what each category has been given, spent and has left. The same maths as the budget page, carry-forward included.",
    endpoints: [
      {
        method: "GET",
        path: "/badges",
        scope: "read",
        summary:
          "The navigation's notice dots: budget_overspent (categories overspent this month), transactions_unread (1 when an expense was added by hand since this key's user last looked) and chat_unread (messages from others since then).",
      },
      {
        method: "POST",
        path: "/badges",
        scope: "write",
        summary: "Clear a dot when its screen is opened. The budget dot clears only when nothing is overspent.",
        body: [{ name: "seen", type: "string", required: true, description: "transactions or chat." }],
      },
      {
        method: "GET",
        path: "/budget",
        scope: "read",
        summary:
          "The month's income, total budgeted, Ready to Assign, age of money, every active category's budgeted, activity and available, and the hidden categories.",
        params: [MONTH],
      },
      {
        method: "POST",
        path: "/budget/assign",
        scope: "write",
        summary: "Set, not add, one category's budgeted amount for a month.",
        body: [
          MONTH,
          { name: "category_id", type: "number", description: "Either this or category_name." },
          { name: "category_name", type: "string", description: "" },
          { name: "budgeted", type: "number", required: true, description: "The amount the category ends up with." },
        ],
      },
      {
        method: "POST",
        path: "/budget/unassign",
        scope: "write",
        summary:
          "Clear over-assigning: take back unspent money from this month's assignments until Ready to Assign is zero, first what sits beyond a target, then categories without a target, then targeted ones. Nothing already spent is undone.",
        body: [{ name: "month", type: "string", description: "YYYY-MM, default this month." }],
      },
      {
        method: "GET",
        path: "/budget/auto-assign",
        scope: "read",
        summary:
          "Preview funding targets from Ready to Assign. Without mode, the total each mode would assign; with mode, the full per-category plan. Writes nothing.",
        params: [
          MONTH,
          { name: "mode", type: "string", description: "underfunded, last_assigned, last_spent, or smart (overspending first, then targets, most-used categories first)." },
        ],
      },
      {
        method: "POST",
        path: "/budget/auto-assign",
        scope: "write",
        summary: "Apply a plan. Capped so it never overbudgets.",
        body: [
          MONTH,
          { name: "mode", type: "string", required: true, description: "underfunded, last_assigned, last_spent, or smart (overspending first, then targets, most-used categories first)." },
        ],
      },
      {
        method: "POST",
        path: "/budget/move",
        scope: "write",
        summary: "Move assigned money from one category to another within a month.",
        body: [
          MONTH,
          { name: "from_category_id", type: "number", required: true, description: "" },
          { name: "to_category_id", type: "number", required: true, description: "" },
          { name: "amount", type: "number", required: true, description: "" },
        ],
      },
      {
        method: "POST",
        path: "/budget/snooze",
        scope: "write",
        summary: "Snooze a category for a month, so its target stops asking to be funded.",
        body: [
          { name: "category_id", type: "number", required: true, description: "" },
          MONTH,
        ],
      },
      {
        method: "POST",
        path: "/budget/unsnooze",
        scope: "write",
        summary: "Remove a category's snooze for a month.",
        body: [
          { name: "category_id", type: "number", required: true, description: "" },
          MONTH,
        ],
      },
    ],
  },
  {
    id: "categories",
    title: "Categories",
    intro: "The envelopes themselves, and the targets that decide what auto-assign funds.",
    endpoints: [
      {
        method: "GET",
        path: "/categories/suggest",
        scope: "read",
        summary:
          "The categories a picker should offer first for an entry: guess is the single best pick (a payee and amount always filed the same way, else the AI's), ranked the categories this payee or description is most often filed under.",
        params: [
          { name: "payee", type: "string", description: "The payee as typed." },
          { name: "memo", type: "string", description: "The description, which often tells a generic payee apart." },
          { name: "amount", type: "number", description: "The amount, for the payee and amount history." },
        ],
      },
      {
        method: "POST",
        path: "/categories/create",
        scope: "write",
        summary: "Add a category.",
        body: [
          { name: "name", type: "string", required: true, description: "" },
          { name: "group_name", type: "string", description: "The group it sits under." },
          { name: "color", type: "string", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/categories/update",
        scope: "write",
        summary:
          "Edit a category, or link it to a subscription, bill, debt account, savings goal or investment account.",
        body: [{ name: "id", type: "number", required: true, description: "Plus the fields to change." }],
      },
      {
        method: "POST",
        path: "/categories/delete",
        scope: "write",
        summary:
          "Delete a category. One with transactions needs reassign_to, and its monthly budgets merge into that target. Its bills move there too.",
        body: [
          { name: "id", type: "number", required: true, description: "" },
          { name: "reassign_to", type: "number", description: "Another category id." },
        ],
      },
      {
        method: "POST",
        path: "/categories/target",
        scope: "write",
        summary: "Set or clear a category's budget target.",
        body: [
          { name: "category_id", type: "number", required: true, description: "" },
          { name: "monthly_amount", type: "number", description: "Required unless clearing." },
          { name: "cadence", type: "string", description: "daily, weekly, monthly, yearly or by_date." },
          { name: "target_date", type: "YYYY-MM-DD", description: "With cadence by_date." },
          { name: "due_day", type: "number", description: "With cadence monthly: the day of the month it is due by, 1-31. null clears it." },
          { name: "snooze_until_month", type: "YYYY-MM", description: "" },
          { name: "clear", type: "boolean", description: "true removes the target." },
        ],
      },
    ],
  },
  {
    id: "bills",
    title: "Bills",
    intro: "Recurring obligations with a due day, monthly or yearly.",
    endpoints: [
      { method: "GET", path: "/bills", scope: "read", summary: "Every bill with amount, due day and cadence." },
      {
        method: "POST",
        path: "/bills/create",
        scope: "write",
        summary: "Add a recurring bill.",
        body: [
          { name: "name", type: "string", required: true, description: "" },
          { name: "amount", type: "number", required: true, description: "" },
          { name: "due_day", type: "number", required: true, description: "1 to 31." },
          { name: "category", type: "string", description: "" },
          { name: "cadence", type: "string", description: "monthly or yearly." },
          { name: "interval_months", type: "number", description: "Every how many months: 1 monthly, 2, 3, 4, 6 or 12 yearly." },
          { name: "due_month", type: "number", description: "1 to 12, the month it next falls in when the interval is over one." },
        ],
      },
      {
        method: "POST",
        path: "/bills/update",
        scope: "write",
        summary: "Edit a bill, or mark this month's instance paid.",
        body: [
          { name: "id", type: "number", required: true, description: "" },
          { name: "mark_paid", type: "boolean", description: "Marks the current month paid." },
          { name: "paid_amount", type: "number", description: "What was actually paid." },
          { name: "is_priority", type: "boolean", description: "" },
          { name: "is_active", type: "boolean", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/bills/delete",
        scope: "write",
        summary: "Delete a bill with its status, history and patterns.",
        body: [{ name: "id", type: "number", required: true, description: "" }],
      },
    ],
  },
  {
    id: "subscriptions",
    title: "Subscriptions",
    intro: "The smaller recurring charges, kept apart from bills so they can be counted on their own.",
    endpoints: [
      { method: "GET", path: "/subscriptions", scope: "read", summary: "Every subscription with amount, due day, how many months apart it falls (interval_months, due_month), whether it falls this month (due_this_month) and whether this month's charge is paid.", params: [MONTH] },
      {
        method: "POST",
        path: "/subscriptions/create",
        scope: "write",
        summary: "Add a subscription.",
        body: [
          { name: "name", type: "string", required: true, description: "" },
          { name: "amount", type: "number", required: true, description: "" },
          { name: "due_day", type: "number", required: true, description: "1 to 31." },
          { name: "interval_months", type: "number", description: "Every how many months: 1 monthly (default), 2, 3, 4, 6 or 12 yearly." },
          { name: "due_month", type: "number", description: "1 to 12, the month it next falls in when the interval is over one." },
          { name: "brand_color", type: "string", description: "" },
          { name: "brand_logo", type: "string", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/subscriptions/update",
        scope: "write",
        summary: "Edit a subscription, or mark this month's charge paid. Only the fields sent change.",
        body: [
          { name: "id", type: "number", required: true, description: "" },
          { name: "name", type: "string", description: "" },
          { name: "amount", type: "number", description: "" },
          { name: "due_day", type: "number", description: "1 to 31." },
          { name: "interval_months", type: "number", description: "Every how many months: 1 monthly, 2, 3, 4, 6 or 12 yearly." },
          { name: "due_month", type: "number", description: "1 to 12, the month it next falls in when the interval is over one." },
          { name: "brand_color", type: "string", description: "" },
          { name: "brand_logo", type: "string", description: "" },
          { name: "is_priority", type: "boolean", description: "A must-pay subscription." },
          { name: "is_active", type: "boolean", description: "" },
          { name: "mark_paid", type: "boolean", description: "This month's charge paid or not." },
        ],
      },
      {
        method: "POST",
        path: "/subscriptions/delete",
        scope: "write",
        summary: "Delete a subscription.",
        body: [{ name: "id", type: "number", required: true, description: "" }],
      },
    ],
  },
  {
    id: "income",
    title: "Income",
    intro:
      "What is expected to arrive, and whether it has. upcoming is true for an active source not yet received whose day is still ahead.",
    endpoints: [
      {
        method: "GET",
        path: "/income",
        scope: "read",
        summary: "Income sources with the month's received and upcoming status.",
        params: [MONTH],
      },
      {
        method: "POST",
        path: "/income/create",
        scope: "write",
        summary: "Add an income source.",
        body: [
          { name: "name", type: "string", required: true, description: "" },
          { name: "amount", type: "number", required: true, description: "" },
          { name: "expected_day", type: "number", required: true, description: "Day of month it usually lands." },
          { name: "is_recurring", type: "boolean", description: "" },
          { name: "target_account_id", type: "string", description: "Where it arrives." },
        ],
      },
      {
        method: "POST",
        path: "/income/update",
        scope: "write",
        summary: "Edit an income source, or mark it received this month.",
        body: [
          { name: "id", type: "number", required: true, description: "" },
          { name: "mark_received", type: "boolean", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/income/delete",
        scope: "write",
        summary: "Delete an income source.",
        body: [{ name: "id", type: "number", required: true, description: "" }],
      },
    ],
  },
  {
    id: "savings-goals",
    title: "Savings goals",
    intro:
      "Saved is the linked category's available balance, assigned minus spent and carried forward, never the lifetime sum of assignments.",
    endpoints: [
      {
        method: "GET",
        path: "/savings-goals",
        scope: "read",
        summary: "Active goals with target and derived saved amount.",
        params: [MONTH],
      },
      {
        method: "POST",
        path: "/savings-goals/create",
        scope: "write",
        summary: "Add a goal, optionally linked to a budget category.",
        body: [
          { name: "name", type: "string", required: true, description: "" },
          { name: "target_amount", type: "number", required: true, description: "" },
          { name: "ynab_category_id", type: "string", description: "Link to a category by id." },
          { name: "ynab_category_name", type: "string", description: "Or by name." },
          { name: "target_date", type: "YYYY-MM-DD", description: "" },
          { name: "description", type: "string", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/savings-goals/update",
        scope: "write",
        summary: "Edit a goal. Only the fields sent change.",
        body: [
          { name: "id", type: "number", required: true, description: "" },
          { name: "include_in_calculations", type: "boolean", description: "" },
          { name: "is_active", type: "boolean", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/savings-goals/delete",
        scope: "write",
        summary: "Delete a goal and clear its budget link.",
        body: [{ name: "id", type: "number", required: true, description: "" }],
      },
    ],
  },
  {
    id: "debts",
    title: "Debts",
    intro: "Open otherDebt accounts with the interest rate, minimum payment and due day kept beside them.",
    endpoints: [
      { method: "GET", path: "/debts", scope: "read", summary: "Every open debt with its override fields, the payoff plans for an extra monthly payment (extra=), months_to_debt_free with it and months_to_debt_free_at_minimums without. Both are null when debt is still left after ten years; the plan then has cleared: false and its months and totalInterest reach only that far. A debt with no payment set is counted at 50 a month in the plans and in months_to_debt_free; months_to_debt_free_at_minimums is null then." },
      {
        method: "POST",
        path: "/debts/update",
        scope: "write",
        summary: "Set a debt's override fields.",
        body: [
          { name: "ynab_account_id", type: "string", required: true, description: "Which debt." },
          { name: "interest_rate", type: "number", description: "Annual percentage." },
          { name: "minimum_payment", type: "number", description: "" },
          { name: "due_day", type: "number", description: "" },
          { name: "original_amount", type: "number", description: "" },
          { name: "notes", type: "string", description: "" },
          { name: "is_priority", type: "boolean", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/debts/reorder",
        scope: "write",
        summary: "Set the display order.",
        body: [{ name: "order", type: "string[]", required: true, description: "Account ids, in the order wanted." }],
      },
    ],
  },
  {
    id: "investments",
    title: "Investments",
    intro: "otherAsset accounts with what goes in monthly and what return is assumed.",
    endpoints: [
      { method: "GET", path: "/investments", scope: "read", summary: "Every investment account with its overrides." },
      {
        method: "POST",
        path: "/investments/update",
        scope: "write",
        summary: "Edit an override, or re-value the account.",
        body: [
          { name: "ynab_account_id", type: "string", required: true, description: "Which account." },
          { name: "monthly_contribution", type: "number", description: "" },
          { name: "expected_return", type: "number", description: "Annual percentage." },
          { name: "value", type: "number", description: "Re-value the account to this." },
          { name: "added", type: "number", description: "Money put in alongside the re-valuation." },
          { name: "ticker", type: "string", description: "" },
          { name: "notes", type: "string", description: "" },
        ],
      },
      {
        method: "POST",
        path: "/investments/reorder",
        scope: "write",
        summary: "Set the display order.",
        body: [{ name: "order", type: "string[]", required: true, description: "Account ids, in the order wanted." }],
      },
    ],
  },
  {
    id: "account",
    title: "Account",
    intro: "The household's data to take away, and deleting the account the key belongs to.",
    endpoints: [
      {
        method: "GET",
        path: "/account/export",
        scope: "write",
        summary:
          "The household's data as one SQLite file, the format Dough runs on, so it opens anywhere and can start a self-hosted instance. Left out: API keys, OAuth tokens, the saved bank and AI keys and the members' passwords. The export in the app's Settings keeps the saved keys and passwords.",
      },
      {
        method: "POST",
        path: "/account/delete",
        scope: "write",
        summary:
          "Delete the key owner's account. Their chats, keys and tokens go; what they added to the household passes to the next member. The last member's deletion removes the whole household. Answers { deleted: \"left-household\" | \"erased-household\" }, or 403 for a wrong password.",
        body: [{ name: "password", type: "string", required: true, description: "The account's password, as confirmation." }],
      },
    ],
  },
];

// Signing in is not an endpoint of the finance API, so it is described beside it rather than in the
// endpoint list, which counts what /api/v1 serves.
export const OAUTH = {
  discovery: "/.well-known/oauth-authorization-server",
  resource: "/.well-known/oauth-protected-resource",
  authorize: "/oauth/authorize",
  token: "/api/oauth/token",
  register: "/api/oauth/register",
  revoke: "/api/oauth/revoke",
};

export const ENDPOINT_COUNT = SECTIONS.reduce((total, section) => total + section.endpoints.length, 0);
