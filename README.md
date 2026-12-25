# Dough

[![Version](https://img.shields.io/github/v/release/rollecode/dough?style=for-the-badge&label=version)](https://github.com/rollecode/dough/releases/latest)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Claude](https://img.shields.io/badge/Claude_AI-cc785c?style=for-the-badge&logo=anthropic&logoColor=white)
[![Build](https://img.shields.io/github/actions/workflow/status/rollecode/dough/ci.yml?branch=main&style=for-the-badge&label=build)](https://github.com/rollecode/dough/actions/workflows/ci.yml)
<img width="80" height="28" alt="YNAB" src="https://github.com/user-attachments/assets/c7300ced-3496-4604-ad5d-22cd60f73276" /> 

A self-hosted personal finance dashboard for households. It runs on its own - managing your accounts, transactions, and envelope budgeting - or connected to [YNAB](https://www.ynab.com/). It uses [Claude](https://code.claude.com/docs/en/cli-reference) for financial advice, spending summaries, transaction categorization, and debt strategies. **Now with [MCP!](https://github.com/rollecode/dough-mcp)**

<img width="1600" height="900" alt="Desktop and mobile screenshot of Dough, tagline says An open-source, AI-powered personal finance dashboard for households." src="docs/hero.png" />

## Why Dough

[YNAB](https://www.ynab.com) is great tool for detailed per-account envelope budgeting, but it has a steep learning curve - and let's face it, not everyone is like you. Your significant other might not care about budgeting at all, and YNAB looks a lot like an enterprise spreadsheet, making it even harder to learn.

When you share finances with a partner, you need a shared view that answers simple questions: "How much can we spend today?", "Are we on track this month?", "Can we afford eating out tonight?". If your app doesn't answer those questions instantly, it fails. The purpose of dought is to provide a simple app where you can log transactions and check your situation without needing to worry about envelope budgeting. The person in your family who does care can then fill in the blanks.

Dough was built to solve this:

- **Daily-budget first** - the headline is one number: how much the household can spend today, across all accounts. Your partner doesn't need to understand account structures or envelope budgeting to use it.
- **Works with or without YNAB** - run Dough standalone with its own accounts, transactions, and envelope budgeting, or layer it on top of YNAB as an intelligence layer. Either way the dashboard answers "how are we doing?"
- **Household-first** - all data is shared. Both users see the same dashboard, same AI advisor, same bills and income. No "my budget" vs "your budget."
- **AI that knows your situation** - Claude has full context of your balance, bills, debts, income dates, and spending patterns. Ask "can I buy lunch today?" and get a real answer based on cash flow simulation, not a generic rule.
- **Cash flow simulation** - the daily budget accounts for when income arrives and when bills are due. It knows your tax payment is due the day before salary and doesn't panic about it.
- **Receipt scanning** - snap a photo of a receipt or a bank statement in the add dialog, the AI reads it and adds the transactions for you.
- **Self-hosted, private** - your financial data stays on your machine. No cloud services, no third-party access. SQLite database you can back up with a single file copy.

## Self-hosted or Dough Cloud

Dough is open source and runs on your own server. A hosted version, Dough Cloud, is coming later for people who would rather not run a server.

| | Self-hosted (open source) | Dough Cloud (coming later) |
|---|---|---|
| Price | Free, AGPL-3.0 | Subscription in the iPhone app |
| Where your data lives | Your own server, in one SQLite file | Dough's server, in a separate database for each household |
| Setup | Node.js, build, run it as a service | Sign up, nothing to install |
| Updates | You pull and rebuild | Done for you |
| Backups | Up to you | Every night, each one checked by restoring it |
| AI | Dougie on your own Claude subscription, everything else on your own Gemini key | Included with a monthly limit, or your own key |
| AI on a Claude subscription | Yes | No: Anthropic does not let hosted apps use subscription logins |
| Bank import (Synci) | Your own Synci account | Your own Synci account |
| YNAB | Your own YNAB account | Your own YNAB account |
| iPhone app | Connects to your server's address | Signs in to Dough Cloud |
| HTTP API and MCP | At your server's address | At Dough Cloud's address |
| Household | One per install, shared by everyone in it | One per account, shared by everyone in it |

### Dough has YNAB-like envelope budgeting

<img width="3138" height="1736" alt="Dough budget view" src="https://github.com/user-attachments/assets/6dbd278f-583a-429c-ad81-b66c7f2c1647" />

## Features

- **Dashboard** with daily budget, burn rate, month status, spending chart, category breakdown, cash flow, and net worth
- **Budget** with built-in envelope budgeting (categories, targets, assign, ready-to-assign, age of money) - used when running without YNAB, or mirrored from YNAB
- **AI advisor** chat with full financial context, shared across household members
- **AI summary** generated daily with spending analysis and projections
- **AI categorization** of new transactions, with a manual override that always wins
- **AI balance check** that compares an account against the real bank balance and explains duplicates or missing entries
- **Bills** tracking with payee matching, overdue detection, and manual paid toggles
- **Income** sources with expected dates and auto-matching to incoming transactions
- **Debts** with editable interest rates and snowball/avalanche strategies (from YNAB or added manually)
- **Investments** with monthly contributions and compound growth projections (from YNAB or added manually)
- **Subscription management**, like Netflix, apps, visually pleasing UI with logos
- **Net worth** history with daily snapshots and area chart
- **Transactions** with month navigation, account balance, search, filtering, day grouping, splits, transfers, and manual entry
- **Automatic bank import** via Synci (optional): imports income and expenses, categorizes them, and pairs internal transfers
- **Accounts** management with balances and reconciliation
- **Real-time** updates via Server-Sent Events across all connected clients
- **Multi-user** household support with shared data and per-user settings
- **Bilingual** English and Finnish with per-user language preference

## Requirements

- Node.js 22+
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) with an active Claude subscription (`claude` command in PATH) for AI features
- Optional: a YNAB account with a [personal access token](https://app.ynab.com/settings/developer) - only if you want to connect YNAB
- Linux or macOS (tested on Arch Linux)

## Installation

```bash
git clone https://github.com/rollecode/dough.git
cd dough
npm install
```

### Configuration

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```bash
# Required: random string for JWT signing
SESSION_SECRET=change-me-to-something-random

# Optional: can be set via settings UI instead
YNAB_ACCESS_TOKEN=your-ynab-personal-access-token
YNAB_BUDGET_ID=your-budget-id

# Optional: path to claude CLI binary, defaults to "claude" in PATH
# CLAUDE_PATH=/path/to/claude
```

### Create users

```bash
USER1_EMAIL=yourname USER1_PASSWORD=yourpassword USER1_NAME="Your Name" \
USER2_EMAIL=partner USER2_PASSWORD=partnerpassword USER2_NAME="Partner" \
npx tsx scripts/seed.ts
```

You can create 1 or 2 users. Set only `USER1_*` vars for a single user.

### Demo data

To try the app, or to take screenshots, without using real finances:

```bash
npx tsx scripts/seed-demo.ts
DOUGH_DB_PATH=data/dough-demo.db npm run dev
```

The script writes `data/dough-demo.db` and refuses to touch `data/dough.db`. Everything in it is
invented: twelve months of transactions, bills, subscriptions, income, categories and balances, all
generated from a fixed seed so repeated runs produce the same database. Sign in with
`demo@example.com` and `demo1234`.

`DOUGH_DB_PATH` points the app at any database file, so the real one stays where it is.

### Build and run

```bash
npm run build
npm start -- -p 3001
```

The app runs at `http://localhost:3001`.

### First login

1. Log in with the credentials from the seed script
2. Set your display name and household details
3. Add your accounts (Settings or the Accounts page), or connect YNAB - see "Modes" below
4. Link your spending account so the daily budget knows what you pay from
5. Add income sources and recurring bills, and set up budget categories and targets

## Modes

Dough runs in one of two modes, chosen automatically by whether YNAB is connected.

### Standalone (no YNAB)

This is the default. Dough manages everything itself:

1. Add your accounts on the Accounts page (or import them via Synci, below)
2. Use the Budget tab for envelope budgeting - create categories, set targets, and assign money
3. Add transactions manually, by scanning a receipt or statement, or automatically via Synci

### YNAB

1. Go to [YNAB Developer Settings](https://app.ynab.com/settings/developer)
2. Create a personal access token
3. Paste it in Dough settings or `.env.local`, then select your budget and sync

Dough caches YNAB data locally in SQLite. Syncing is manual (button press) to avoid rate limits, and the app works fully offline with cached data.

## Automatic bank import (Synci)

Optional. Connect [Synci](https://synci.io/) (a bank-aggregation API) to import transactions automatically:

1. Paste a Synci API token in Settings
2. Map your bank accounts to Dough accounts
3. Dough imports income and expenses, categorizes them with AI, and pairs internal transfers between your own accounts

Imports are deduplicated against existing transactions, so a manual entry and the later bank import will not double up.

## AI setup

Dough uses the [Claude CLI](https://docs.anthropic.com/en/docs/claude-code) for AI features. Install it and make sure `claude` is available in your PATH.

AI features:
- **Chat advisor** with full financial context (balance, transactions, bills, debts, investments, income)
- **Daily summary** with spending analysis and month-end projections
- **Transaction categorization** as you type or on import
- **Receipt and statement scanning** that reads an image or PDF and extracts the transactions
- **Balance reconcile** that explains why an account differs from the real bank balance
- **Debt payoff suggestions** with strategy recommendations

Dougie, the chat advisor, runs on the Claude CLI. Everything else (categorizing, receipt reading, the summary, debt advice and balance reconcile) runs on Google Gemini 3 Flash once a Gemini API key is saved in Settings, which costs a fraction of Claude through its API. Without a Gemini key those tasks use the Claude CLI too. Use a paid Gemini key: Google's free tier may use what is sent to improve its products.

Settings shows whether each AI service works and how much of the monthly AI limit is used. Self-hosted, the limit is unlimited.

All AI prompts are editable in Settings. The household profile is injected into every prompt for personalized advice.

## Running as a service

### systemd (Linux)

```bash
mkdir -p ~/.config/systemd/user
```

Create `~/.config/systemd/user/dough.service`:

```ini
[Unit]
Description=Dough personal finance app
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=/path/to/dough
ExecStart=/path/to/node node_modules/.bin/next start -p 3001
Restart=on-failure
RestartSec=2
TimeoutStopSec=5
KillMode=mixed
SuccessExitStatus=143
Environment=NODE_ENV=production

[Install]
WantedBy=default.target
```

```bash
systemctl --user enable --now dough
```

### Cloudflare tunnel (optional)

To expose the app over the internet:

```bash
cloudflared tunnel create dough
cloudflared tunnel route dns dough your-domain.example.com
```

Create `~/.cloudflared/config-dough.yml`:

```yaml
tunnel: <tunnel-id>
credentials-file: ~/.cloudflared/<tunnel-id>.json
ingress:
  - hostname: your-domain.example.com
    service: http://localhost:3001
  - service: http_status:404
```

## HTTP API and MCP

Dough exposes a versioned API under `/api/v1/*` for programmatic access, separate from the
cookie-authenticated internal routes. It authenticates with an API key, stored only as a SHA-256
hash and shown once at creation. Create one in the app under Settings, then API keys, with read, or
read and write. Revoking it there stops it working on the next request.

```bash
curl -s https://your-domain.example.com/api/v1/summary -H "Authorization: Bearer $DOUGH_API_KEY"
```

A key can also be minted on the machine that owns the database, which is how it worked before the
settings page existed:

```bash
npx tsx scripts/create-api-key.ts --name "dough-mcp" --scopes read
```

### The API reference

Every instance serves its own reference at `/api-docs`, and on the `api.` subdomain of whatever
domain it runs on. Nothing to configure: point the name at the same instance and
`api.your-domain.example.com` answers with the reference, while any other path there redirects to
the app. `/api/v1/*` is served on that host too, so a client can call the API at the same address
the docs describe. The page reads no data and is public; the cookie-authenticated routes are not
reachable on that host.

```bash
cloudflared tunnel route dns dough api.your-domain.example.com
```

Add it to the tunnel's ingress beside the app hostname:

```yaml
ingress:
  - hostname: your-domain.example.com
    service: http://localhost:3001
  - hostname: api.your-domain.example.com
    service: http://localhost:3001
  - service: http_status:404
```

If an instance already lives on a name starting with `api.`, set `DOUGH_DOCS_HOST` to the exact host
that should serve the reference instead.

Every instance is also an MCP server at `/mcp`, with a tool for each API endpoint, so Claude or any other MCP client can read and update your finances. Each person signs in with their own Dough account. Settings has a card with a one-click Claude install, the Claude Code command and a JSON configuration with a fresh key. See [Public API](docs/public-api.md) for details.

## Backups

The SQLite database is at `data/dough.db`. Back it up regularly:

```bash
sqlite3 data/dough.db ".backup /path/to/backup/dough-$(date +%Y%m%d).db"
```

## Development

```bash
npm run dev
```

Runs with Turbopack at `http://localhost:3000`.

### Code style

- Custom CSS framework (no Tailwind), classes over inline styles
- Sentence case for headings and commits
- Verbose logging at every step (debug, info, warning, error)
- DRY code, shared utilities extracted
- No emojis in code or commits

### Adding a new page

1. Create the page at `src/app/(app)/your-page/page.tsx`
2. Add the API route at `src/app/api/your-feature/route.ts`
3. Add translations to `src/lib/i18n/en.ts` and `fi.ts`
4. Add sidebar nav item in `src/components/layout/sidebar.tsx`
5. Use existing CSS classes from `src/styles/modules/pages.css`

### Adding translations

All UI text lives in `src/lib/i18n/en.ts` (English) and `fi.ts` (Finnish). Add keys to both files with matching structure.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Keep commits concise and in present tense
5. Update `CHANGELOG.md` and relevant docs
6. Submit a pull request

## Documentation

Detailed docs live in the `docs/` directory:

- [Setup guide](docs/setup.md) - installation, configuration, deployment
- [Features](docs/features.md) - complete feature list
- [Architecture](docs/architecture.md) - tech stack, database schema, data flow
- [API reference](docs/api.md) - all internal endpoints
- [Public API](docs/public-api.md) - the key-authenticated `/api/v1` API for scripts and MCP
- [CSS framework](docs/css-framework.md) - styling conventions
- [Real-time](docs/real-time.md) - SSE implementation
