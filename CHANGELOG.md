### 5.1.3: 2026-12-29

* Fix bills keeping the old name of a renamed or merged category

### 5.1.2: 2026-12-27

* Fix split purchases shrinking when saved again
* Fix split loan payments counting twice on the loan
* Fix removing a split leaving its parts behind
* Fix transfers changing or going on one account only
* Fix splitting a part breaking up its purchase
* Fix edits to a split purchase reaching one part only
* Fix other edits getting lost when saving a split
* Fix bank import mistaking split parts for whole purchases
* Fix bank import skipping purchases of equal amount
* Fix bank sync undoing a corrected transfer
* Fix YNAB sync deleting entries made in Dough
* Fix purchases deleted in YNAB staying in earlier months
* Fix loan payments added on the web not lowering the loan
* Fix bills staying paid after their payment is deleted
* Fix saving an account's name writing back an old balance
* Fix debt and investment edits writing back old balances
* Fix overpaid loans shown as debt
* Fix late contributions missing from investments
* Fix old YNAB budgets returning after a restart
* Fix YNAB sync keeping assignments set back to 0
* Fix opening balances ignored before the first assignment
* Fix deleting a category losing its opening balance
* Fix payments from excluded accounts lowering budget categories
* Fix hidden categories freeing the money they hold
* Fix Ready to Assign of later months ignoring account balances
* Fix renamed accounts and Transfer-named shops skewing the budget
* Fix interval changes moving due months to January
* Fix bills with uneven intervals falling in different months
* Fix finished months keeping figures from mid-month
* Fix paid loans and closed investments lowering the daily budget
* Fix loan payments without a due day reserved twice
* Fix next month's reserved saving released on payday
* Fix tomorrow's budget missing pay on a month's last day
* Fix AI summary counting received pay and wrong bills
* Fix Dougie's daily budget differing from the dashboard
* Fix must-pay subscriptions missing from the web dashboard's budget
* Fix settings showing bills always included when set to auto
* Fix paid debts' payments vanishing from the net worth forecast
* Fix debts that never clear shown as 10 years
* Fix reordering debts dropping payments set in the budget
* Fix saving a debt freezing a payment set in the budget
* Fix saved net worth and its forecast leaving out cash accounts
* Fix month comparison counting this month's days in last month
* Fix Dougie expecting pay that has already arrived
* Fix retyping a transfer's amount reversing it
* Fix new loans and investments changing Ready to Assign
* Fix split parts changing places on each save
* Fix open transactions list missing splits made elsewhere
* Fix credit cards missing from Accounts and net worth cards
* Fix AI summary failing on a new install until restart
* Fix opened investment listing its payments twice
* Fix debt charts cutting amounts of 100k and more
* Fix debt-free dates hiding the payment they assume
* Fix lowercase start in the dashboard's caution
* Fix debt-free time counting an extra payment nobody makes
* Fix transfers saved without an amount reversing later
* Fix YNAB mortgages and other loans counting as accounts
* Fix iPhone app's debt-free date without a set payment
* Fix debt-free time running out of its card

### 5.1.1: 2026-12-26

* Name payoff months in the user's language
* Fix repeated payoff months at the end of a month
* Update dependencies

### 5.1.0: 2026-12-25

* Colour subscription switches and Paid badges by brand
* Remove the empty space under income and bill rows
* Make all headings at least semibold
* Fit the time horizon field to its digits
* Colour the numbers in the savings streak tooltip
* Make tooltips black
* Tone down inputs, buttons and filter chips

### 5.0.4: 2026-12-25

* Mute the purple at the bottom of the background
* Make card backgrounds more see-through
* Soften the active and hovered sidebar links
* Make numbers in text semibold

### 5.0.3: 2026-12-25

* Fix empty space in dashboard cards when the budget is low
* Make the background darker with a clearer gradient

### 5.0.2: 2026-12-25

* Show the weekday and full date in dashboard chart tooltips
* Fix the tight hover background on recent transactions
* Keep the month switcher's arrows in place
* Blend the budget top bar into the background
* Fix the month row hiding while scrolling on phones
* Colour subscription cards by their brand

### 5.0.1: 2026-12-25

* Fix the dashboard jumping while it loads
* Show placeholders for the greeting and spending line
* Keep the AI summary's space reserved between visits
* Add a version badge to the README

### 5.0.0: 2026-12-25

* Change the look to near-black purple with quieter accents
* Change fonts to wide Mona Sans headings and Instrument Sans text
* Change the smallest text size to 16 pixels
* Replace spotty background gradients with one even wash
* Remove glass effects from cards
* Change menu highlights to fit their text
* Remove empty space in dashboard and phone cards
* Fix net worth line vanishing around New Year
* Fix daily budget dates showing month 13

### 4.8.18: 2026-12-23

* Fix strangers locking a known browser out of login
* Fix moderate alerts in build tools

### 4.8.17: 2026-12-23

* Add two-step login with recovery codes
* Add password change and sign out everywhere
* Fix simultaneous logins passing the attempt limit
* Fix login page redirecting to other sites
* Change data export to ask for the password
* Add limits to app registration and remove unused apps
* Add browser protection headers and optional HTTPS redirect

### 4.8.16: 2026-12-23

* Fix bills staying unpaid without the web app

### 4.8.15: 2026-12-23

* Fix vulnerable cross-spawn, es-toolkit, hono and semver versions

### 4.8.13: 2026-12-06

* Fix the iPhone chat missing the partner's messages

### 4.8.12: 2026-11-19

* Fix stale cleared balance on accounts

### 4.8.11: 2026-11-15

* Fix AI errors hidden behind the Cloudflare error page
* Run all AI on Claude for owner households
* Fix vulnerable Next.js, zod and qs versions

### 4.8.10: 2026-10-23

* Fix two equal transfers sharing one leg

### 4.8.9: 2026-10-18

* Add every debt payment to the debts page
* Add a daily report page with regenerate and chat
* Add the daily report to MCP

### 4.8.8: 2026-10-14

* Fix net worth chart lagging behind the balances

### 4.8.7: 2026-10-14

* Fix linked payments not lowering debts and investments
* Show payments under each debt and investment
* Add debt balance reconciling to the API

### 4.8.6: 2026-10-13

* Add PixelUnion icon
* Fix oversized subscription logos
* Change the subscriptions total label to active monthly subscriptions

### 4.8.5: 2026-10-08

* Add monthly targets due by a day

### 4.8.4: 2026-10-08

* Fix YNAB sync timer sent to the login page

### 4.8.3: 2026-10-08

* Add a server-wide secret for sync timers

### 4.8.2: 2026-10-08

* Update packages with security fixes

### 4.8.1: 2026-10-08

* Add a daily budget cap
* Change trimming of big daily budgets to its own amount
* Fix Settings scrolling sideways on phones
* Fix AI status heading spacing
* Move YNAB sync hour into the YNAB card

### 4.8.0: 2026-10-08

* Change the pace line to follow the daily budget
* Change the savings streak to match the pace line
* Fix web month status counting yearly bills monthly
* Add trimming of big daily budgets

### 4.7.5: 2026-10-07

* Change the pace line to count overspending once

### 4.7.4: 2026-10-05

* List hidden categories with money in them in the API
* Count hidden categories' money in the app's budget totals
* Choose default transfer accounts in Settings
* Swap the transfer's accounts with one button

### 4.7.3: 2026-10-04

* Fix attachments of any type and size reaching AI
* Fix logged-out sessions staying valid
* Fix password guessing past the login limit
* Add signing out connected apps in Settings
* Fix API exports including saved keys and passwords
* Change Dougie to leave accounts, settings and rules alone
* Fix AI text loading outside images
* Fix members resetting the AI spending limit
* Fix Dougie answering without a valid session
* Add AI service status and limits to Settings
* Add unlimited AI for owner households in the cloud
* Fix an API key showing in the server log
* Add a self-hosted and cloud comparison to the README
* Fix receipt reading hiding why it failed
* Change AI except Dougie to Gemini 3 Flash
* Fix the chat page footer alignment and gap
* Fix chat amount colours to match the iPhone app
* Fix debt payoff plans losing paid-off payments

### 4.7.2: 2026-10-03

* Measure the burn rate over the last 30 days
* Leave chosen payees out of the burn rate, picked as in the add dialog
* Draw the burn bars from those same days
* Share the burn rate's days with the phone
* Keep budget popovers above the rows of other groups
* Open the payee merge dialog from Settings
* Choose which name a payee merge keeps
* Blend the net worth line along its direction through zero
* Remove the bank sync notice from the dashboard
* Colour chat amounts by expense, income and transfer
* Stop Dougie referring to Dough as somewhere else

### 4.7.1: 2026-10-02

* Count only monthly subscriptions in the monthly total
* Drop the subscription count under the monthly total

### 4.7.0: 2026-10-01

* Let subscriptions recur yearly or every few months, like bills
* Show Strava's own mark
* Count a yearly bill only in the month it falls due
* Offer every API endpoint as an MCP tool
* Let Dougie act on what you ask, not only advise
* Let Dougie answer in the language you write in
* Sign in to YNAB instead of pasting a token, when the instance has a YNAB app
* Keep debt and investment fields an update does not send
* Download the household's data and delete an account
* Show recent transactions from before the 1st
* Give each payee its last description in the API
* List YNAB budgets with the household's own token
* Keep a saved AI key when its field is left empty
* Run Claude on a household's own Anthropic key when it has one
* Encrypt saved credentials when an encryption key is set
* Serve several households from one instance, each in its own database
* Add scripts to add a person and migrate a database

### 4.6.1: 2026-09-30

* Stop the debt and investment tables jumping on hover
* Set all small text to one size, 13 px
* Give the API the debt-free month at minimum payments
* Update Next.js to 16.3.8 for a security fix
* Update React, charts, icons and the database driver
* Restart the server without waiting on open live updates

### 4.6.0: 2026-09-30

* Show debts as a table on desktop, opening to a large chart
* Show the debt breakdown as one bar with a debt-free date
* Show investments as a table on desktop, opening to the price chart
* Colour price charts by their own range, not today's move

### 4.5.0: 2026-09-30

* Add a smart auto-assign that covers overspending first
* Suggest categories over the API
* Create a category while adding a transaction

### 4.4.0: 2026-09-30

* Add the Revolut brand icon
* Colour money left in a category green
* Light the transactions dot only for someone else's entry
* Search the API ledger by any field, amount included
* Serve the navigation's notice dots over the API
* Click Over-assigned to take the excess back
* Rename and merge payees, with AI merge suggestions
* Show last month's daily spend next to the daily budget in settings
* Tighten the gap above the budget header on phones
* Colour budget pills yellow short of target, green funded, grey without a target
* Fix a doubled euro sign in the target progress text
* Show still needed, total targets and income left after targets on the budget
* Spread the daily budget only until payday when it is sooner
* Count the savings streak the same way in the API
* List hidden categories in the budget API
* Return budget categories in their saved order
* Count uncategorised spending as spending, not as a bill
* Leave a yearly bill out of overdue until its month
* Keep payoff figures whole on a narrow phone
* Let an app link items to budget categories
* Read the pace line against each day's own budget
* Draw the same pace line in the app and the browser
* Add an AI assistants card to settings
* Serve MCP at /mcp on every instance
* Let web clients like claude.ai sign in
* Let an app set the order accounts are listed in
* Refuse app sign-ins without S256 PKCE
* Limit how often apps can register
* Remove a private address from the README
* Run the AI with no tools and none of the server secrets
* Upgrade Next.js to 16.3.5 and patch dependency advisories
* Check every push with CI, CodeQL and a secret scan
* Add a test runner with first tests
* Fix lint errors
* Fix setup of a fresh database
* Keep a receipt's price when picking a payee
* Give the consent buttons half the width each
* Report ten top categories to a phone
* Serve ticker prices and sparklines over the API
* Open the spending heatmap at today rather than part scrolled
* Read every category budget in two queries instead of two per category
* Index the columns the category walk filters on
* Report what an unlinked savings goal holds over the API
* Write durations out as years and months
* Model the investment projection in one place and serve it over the API
* Model the net worth projection in one place and serve it over the API
* Serve every brand mark as a file, so both clients draw the same logo
* Order the cash flow months oldest first
* Fix the transactions API failing on a broken query
* Read the cash flow history from the ledger, not from the YNAB snapshots
* Count debt payments and investments still to come in the month status
* Count only income already received in the cash flow bar
* Say what the month status tooltip actually counts
* Align the transactions balance on mobile
* Fix list card backgrounds spilling past rounded corners
* Larger, better spaced info icon on the dashboard heading
* Report personal spending separately from the household in the dashboard payload
* Hold the pace line to the targets each past day was given
* Read and write the daily budget figures over the API
* Serve known payees with their usual category and account
* Send full transaction rows in the dashboard payload

### 4.3.0: 2026-09-20

* Sign in to your own instance over OAuth 2.1
* Register clients dynamically, so nothing needs configuring
* Ask for consent before an app reads or writes anything
* Accept OAuth tokens wherever an API key works
* Pick a payee for a bill instead of writing a wildcard
* Match bills without a YNAB sync, so matching runs in local mode
* Move a bill's due day to the day it is actually paid
* Stop rejecting a payment made earlier than the due day
* Serve the whole dashboard from one API call
* Share the dashboard maths between the app and the API
* Fix the API reference wash covering only the centre column
* Copy button in the API reference loses its box

### 4.2.1: 2026-09-20

* Highlight and copy code snippets in the API reference
* Spending heatmap shades quiet days red instead of grey
* Black code blocks and a violet theme in the API reference
* Faint violet wash behind the API reference

### 4.2.0: 2026-09-20

* Serve the API reference at /api-docs and on the api. subdomain
* Document every v1 endpoint in one place
* Create and revoke API keys in settings
* Show a new API key once, then only its prefix
* Social share image, title and description
* Logo replaces the wordmark on the login page
* Net worth matches between dashboard and its own page
* Record net worth daily again, not only on a YNAB sync
* Keep one net worth figure per day for the whole household

### 4.1.2: 2026-09-20

* Fix see-through mobile menu on desktop widths

### 4.1.1: 2026-09-20

* Fix settings fields sticking together

### 4.1.0: 2026-09-20

* Open the matching page from a dashboard card
* Keep info tooltips inside the screen
* Spell out days in age of money

### 4.0.4: 2026-09-20

* Savings streak counts what you actually spent
* Keep the summary tooltip on screen

### 4.0.3: 2026-09-20

* Actually hide metric card icons on mobile

### 4.0.2: 2026-09-20

* Smaller top categories donut on mobile
* Thinner donut ring
* Hide metric card icons on mobile
* Top align recent transaction rows
* Smoother background gradient on mobile

### 4.0.1: 2026-09-19

* Fix budget popovers opening behind other cards
* Fix version footer alignment

### 4.0.0: 2026-09-19

* Redesign the interface in glass
* Replace indigo with violet
* New category colours that work for colour blindness
* Keep green, amber and red for money direction only
* Colour the spending heatmap green to red
* Chart the savings streak, burn rate and month status
* Show the three biggest category movers
* Link trend categories to the budget
* Scale the top categories donut to the card
* Collapse the nav from the logo
* Give the page more room on desktop
* Drop to one column before cards overflow
* Add demo data for screenshots
* Add DOUGH_DB_PATH to pick a database

### 3.21.1: 2026-09-19

* Stop accidental double-tap zoom on mobile

### 3.21.0: 2026-09-18

* Bills can recur every N months, not just monthly or yearly
* A linked bill sets aside amount / interval each month
* Hide the centered wordmark on the mobile top bar
* Outsider brand icon
* Fix horizontal overflow from hidden info tooltips
* Disable pinch zoom on mobile

### 3.20.0: 2026-09-01

* Switch interface font to Google Sans
* Set the wordmark to Syne bold
* Numbers at 700, other weights capped at 600
* Raise minimum text size to 13px
* Keep heatmap axis labels small
* Fix icon top-margin misalignment
* Stop the dashboard clipping popovers
* Add pie mark beside the sidebar wordmark
* Add real brand icons for subscription logos
* Center list name rows, brighten priority toggles
* Nudge sidebar logo spacing and info-icon opacity

### 3.19.2: 2026-09-01

* Leave budget-excluded accounts out of the Ready to Assign reconciliation, so their balances no longer inflate the assignable total

### 3.19.1: 2026-08-31

* Space the info icon out from the dashboard "Yhteenveto" heading and scale it up to match the heading size

### 3.19.0: 2026-08-24

* Leave a whole category out of the spending reports, for money that belongs to someone else but runs through the household accounts; its transactions drop out wherever they were paid from, while the budget still absorbs them
* Category inspector gets the toggle and the budget list shows a badge for an excluded category
* `/api/v1/accounts` returns `budget_excluded` per account, so a key-authed client sees the same excluded accounts the app does
* `/api/v1/budget` returns `budget_excluded` per category and `/api/v1/categories/update` accepts it
* Fix `/api/v1/summary` reporting the current month's `budgeted` and `activity` for a past month

### 3.18.0: 2026-08-20

* Add `/api/v1/income`: list income sources with this month's received/upcoming status (so future incomes are listable), plus create/update/delete, mirroring the internal route through a shared income write lib

### 3.17.1: 2026-08-19

* Rename the dashboard "Erääntyviä laskuja" tile to "Erääntyviä maksuja": it aggregates bills, subscriptions and debts due, not just bills, and add an info-icon tooltip explaining that (the Laskut page counts only recurring bills, so its unpaid total is smaller)
* Gate the dashboard's due-payments and upcoming-obligations totals by a yearly bill's due month, so a yearly bill no longer inflates the figure in months when it is not due
* Info icons next to labels no longer carry a redundant left margin on top of the flex gap; the label-to-icon gap is a consistent 0.4rem

### 3.17.0: 2026-08-19

* Add key-authed `/api/v1` write endpoints covering every entity the app can edit: bills, subscriptions, savings goals, accounts, categories (and their targets), debts and investments create/update/delete, plus budget move and snooze/unsnooze. Each mirrors its session route through a shared write lib so both paths stay one source of truth
* Add `/api/v1/debts` and `/api/v1/investments` read endpoints (accounts joined with their overrides) so an API client can see current values before editing

### 3.16.0: 2026-07-31

* Add yearly bills: a recurring bill can now recur once a year on a chosen month and day instead of only monthly. A yearly bill reserves budget only in and near its due month and stays out of the monthly bill total the rest of the year
* Show a refreshing indicator while budgeting: covering an overspend (from Ready to Assign or another category) and moving money now show an updating pill instead of looking frozen during the save and reload

### 3.15.2: 2026-07-11

* Fix the budget claiming more money to allocate than the accounts actually hold once a transaction was excluded: exclusion pulled the cost out of both the category and Ready to Assign, so money that had really left the account was absorbed nowhere. `budget_excluded` now only hides a transaction from spending reports (cash flow, trends, heatmap, burn rate, today's spent, month expenses); the category it is filed under still absorbs the cost and Ready to Assign stays untouched, so the accounts and the budget reconcile again

### 3.15.1: 2026-07-11

* Keep the daily budget on real cash balances for excluded transactions instead of adding the excluded amount back: excluding a transaction still drops it from spending, category and cash-flow reporting and holds Ready to Assign steady, but no longer inflates the spendable pool (which double-counted money that moved in from an excluded account)

### 3.15.0: 2026-07-11

* Add a per-transaction "exclude from budget" toggle in the transaction editor: an excluded row drops out of every budget figure (daily budget, category activity and available, Ready to Assign, cash flow, income, spending trends) but keeps affecting the real account balance and staying in the ledger, and shows an "Excluded" badge
* Net excluded transactions out of the budgetable balance so Ready to Assign and the daily budget stay consistent while the real account balance still reflects the money that moved

### 3.14.2: 2026-07-11

* Fix every transfer opening with an empty Vastatili ("Ei toista tiliä"): the edit dialog always reset the counterpart to blank, so a paired transfer looked counterpart-less and saving it stripped the counterpart off; the dialog now pre-selects the real counterpart account parsed from the transfer's "Transfer : <account>" leg
* Make internal-transfer counterpart maintenance idempotent: re-saving an already-paired transfer reuses its existing opposite leg instead of fabricating a duplicate; shared by the edit and create paths via reconcileCounterpartLeg

### 3.14.1: 2026-07-11

* Fix "Tavoitteet täyteen" (fund to targets) computing 0 while many categories are underfunded: the auto-assign underfunded plan read only manual `category_targets` and ignored every target that comes from a budget link (subscription, bill, debt, investment, savings goal), so a budget built entirely on links funded nothing; the budget row and auto-assign now resolve targets through one shared `makeTargetResolver`, and fund-to-targets tops each category up to the target the row shows
* Make the transaction list item meta line semibold
* Fix a horizontal scrollbar on the debts tab by letting the grid cells and edit row shrink within their column (`min-width: 0`)

### 3.14.0: 2026-07-07

* Make savings-goal budget links real and visible: picking a category in the goal modal now actually ties the goal's progress to the budget (previously only the budget inspector's link drove derivation while the modal wrote a dead field), clearing the picker unlinks the goal back to a manually tracked savings monitor, the modal shows which budget group/category the goal is linked to, and deleting a goal clears its category links
* Replace the goal modal's category picker with a shared budget-link control used by the savings, subscription, debt and investment editors alike: it shows where the item is linked (clickable, jumps to the budget page and flashes the linked category row via `/budget?cat=<id>`), unlinks with one click, and links by picking a category with immediate effect; the derived saved-amount explanation moves behind the standard info-icon tooltip
* Disable the saved-amount field on a linked goal (the value is derived from the linked category's available balance, so typing into it never showed up): it now greys out at half opacity with a note saying it is derived, and the stored manual value survives for a later unlink

### 3.13.0: 2026-07-07

* Add a write-scoped v1 endpoint for creating a transaction (`POST /api/v1/transactions/create`), so an authorized API client can add a row Synci has not imported yet - most importantly a pending card hold (varaus) - and dough matches the bank's available balance to the cent; amount is the absolute value with `inflow` for direction, `cleared` can be `uncleared` for a pending hold, and marking it an internal transfer with a counterpart account maintains the opposite leg, local mode only
* Extend `lib/local-transactions.ts` with `createLocalTransaction`, mirroring the update path's insert and signed balance-delta mechanics including the internal-transfer counterpart leg

### 3.12.0: 2026-07-06

* Add write-scoped v1 endpoints for editing and deleting transactions (`POST /api/v1/transactions/update`, `POST /api/v1/transactions/delete`), so an authorized API client can fix a misrouted transfer or remove a bad row; updates are partial (only provided fields change) and marking a row an internal transfer with a counterpart account maintains the opposite leg, local mode only
* Extract the local-mode transaction update and delete logic into `lib/local-transactions.ts`, shared by the session-authenticated route and the v1 API

### 3.11.2: 2026-07-03

* Fix the cover/fund/move/activity popovers being buried under a dark overlay on phones: the calculator sheet's dimmed backdrop style hit the backdrop class those popovers share, so it now applies only to the calculator's own backdrop
* Make covering overspending one click: when there is not enough unbudgeted money to cover from, the Kata button jumps straight to the overspent list instead of opening a menu whose only option was Erikseen

### 3.11.1: 2026-07-03

* Fix the phone budget layout collapsing rows onto extra lines: the compact four-column grid and the calculator bottom sheet were declared in a media block earlier in the stylesheet than the base rules of the same selectors, so the base rules won and the fourth cell wrapped; the compact grid is now the mobile-first base and phone overrides live after every rule they override
* Never mark a transaction as an internal transfer without its counterpart account: the category-only fallback created transfers reading "no second account (external)"; an unpaired row now stays as is until the opposite leg arrives or the counterpart is learned
* Relabel both legs when a late-arriving leg attaches to an existing transfer, and self-heal any transfer leg still showing the original payee once its opposite leg exists, so the counterpart account is always visible
* Stop suggesting and prefilling the literal `Synci` import marker as a transaction description

### 3.11.0: 2026-07-03

* Stop fabricating the opposite leg of a transfer when the counterpart account is bank-fed: the real leg always arrives from the bank on its own schedule, so a fabricated one doubled the transfer and permanently drifted the counterpart balance; fabrication now only happens for accounts Synci does not feed
* Let transfer pairing reclaim an inflow the fallback filed as income: the opposite leg often arrives days later, and without re-pairing the money stayed income on one account while the other side became a transfer with no counterpart, inflating income and mismatching balances (pattern-matched paychecks stay protected)
* Attach late-arriving transfer legs of either direction to an existing single-leg transfer, not just incoming ones
* Categorise an unmatched inflow from a payee the household only spends at as a refund to that payee's usual category instead of income, so a courier or shop refund no longer shows up as money to budget
* Never offer income categories to the AI expense categoriser

### 3.10.2: 2026-07-03

* Scope the Synci import duplicate check to the same account: matching on amount alone across all accounts made an everyday round-sum card payment count as a duplicate of a same-size transfer on another account days earlier, permanently dropping the real purchase and leaving the account balance above the bank's

### 3.10.1: 2026-07-03

* Walk every page of the Synci transactions feed instead of only the newest one: the API ignores its per-account filter and plain page parameter (pagination is `page[number]`/`page[size]`), so the sync only ever saw the latest 25 transactions and a quiet account's purchases were pushed out of the window by busier accounts and silently lost; the full walk also backfills anything missed earlier

### 3.10.0: 2026-07-02

* Open a finger-sized calculator sheet when editing an assigned amount on a touch device: the native number keypad has no operator keys, so expressions like 50+10 could not be typed on mobile; the first digit replaces the prefilled amount and operators build on it, matching the keyboard behaviour
* Show the activity (spent) column in the budget on phones with a compact four-column layout instead of dropping the column

### 3.9.0: 2026-07-01

* Make everything that read YNAB-only tables work in local mode, so households that started on YNAB and moved off it (or never used it) see correct data everywhere
* Dashboard: build the current month's category spending from the local ledger instead of the frozen `ynab_categories` rows, which are empty for months added since the cutover
* AI summary and chat: fix the local category-activity sign (spending was stored positive, so the "spending by category" breakdown filtered itself out to empty) and derive the previous-months comparison from the transactions ledger instead of the stale `monthly_snapshots` table
* Debts: read debt accounts from the live accounts table (not the frozen `ynab_cache` snapshot) and resolve category-linked monthly targets from the local budget when YNAB is disconnected
* Category list endpoint now serves the local categories table in local mode

### 3.8.0: 2026-07-01

* Make the monthly cash flow chart work without YNAB: in local mode the income and expenses for both the current and past months now come from the actual transactions ledger (internal transfers excluded) instead of the frozen YNAB-era `ynab_month_budget` and `monthly_snapshots` tables, which were never updated after the cutover and showed stale or zero figures
* Add shared local cash-flow helpers (`cashFlowForMonth`, `topExpenseCategories`, `recentTransactionMonths`) so every consumer derives money-in/money-out the same way

### 3.7.1: 2026-07-01

* Recognise an outflow to an own account as a transfer, not an expense: Synci auto-pairing only classified incoming legs, so moving money to an account it does not sync stayed an expense; a new outflow pass mirrors the inflow one, marking outflows to a confirmed transfer payee as internal transfers and filling the counterpart leg when the account is known

### 3.7.0: 2026-07-01

* Make the transactions search match the amount and the memo too, not just payee and category: a numeric query is compared against the amount formatted to cents and accepts a Finnish decimal comma (12,50), so searching 200 finds a 200 EUR transfer that has no matching text

### 3.6.2: 2026-07-01

* Show a just-added transaction at the top of its day instead of the bottom: same-day rows now tie-break on insertion order (`MAX(rowid)`) rather than the `ynab_id` alias, which for local rows is a random `local_<uuid>` that scattered them, fixing the transactions list, the dashboard current-month feed and the reconcile recent list

### 3.6.1: 2026-07-01

* Document the write-scoped v1 budget endpoints (`budget/assign`, `budget/auto-assign`) in `docs/public-api.md`

### 3.6.0: 2026-07-01

* Reconcile the current month's Ready to Assign against real account balances in local mode (on-budget balance = Ready to Assign + category available), so money accumulated before the YNAB cutover is counted as assignable instead of being lost to the income-only carry-forward

### 3.5.0: 2026-07-01

* Add write-scoped v1 endpoints for budgeting: `POST /api/v1/budget/assign` sets one category's amount and `GET/POST /api/v1/budget/auto-assign` previews and applies target funding, so an authorized client can do the monthly budget
* Extract the auto-assign planning into `lib/auto-assign.ts` shared by the internal route and the v1 API

### 3.4.1: 2026-07-01

* Let the `/api/v1` public API bypass the session-cookie middleware so key-authenticated requests reach the routes instead of being redirected to the login page

### 3.4.0: 2026-07-01

* Add a read-only public API under `/api/v1` (summary, accounts, transactions, budget, net worth, bills, subscriptions, savings goals) authenticated by API key, so external clients like the Dough MCP server can read finances without a browser session
* Add an `api_keys` table and a `scripts/create-api-key.ts` minting script that stores only a SHA-256 hash and prints the key once, with `read`/`write` scopes for future write access
* Document the public API and key handling in `docs/public-api.md`

### 3.3.2: 2026-06-30

* Fix Ready to Assign staying at zero after payday in local mode: the cutover month's frozen, partially-synced YNAB figures no longer pin income, so local inflows from the first Synci-fed month on drive Ready to Assign and a paycheck now shows up as money to budget

### 3.3.1: 2026-06-29

* Count income that lands tomorrow in the tomorrow's-budget preview, so the day before payday no longer shows you can spend max 0 next to the note that money arrives tomorrow

### 3.3.0: 2026-06-29

* Fill the counterpart account on single-leg Synci transfers: the edit dialog now learns which account a transfer payee moves money from, so when the bank delivers only the receiving leg the sync sets the Vastatili and recreates the missing opposite leg, which also corrects the source account balance

### 3.2.5: 2026-06-29

* Fix the days-until-payday countdown when payday falls on a day the month does not have: an income expected on the 31st now counts down to the clamped last day, so the day before payday reads one day, not two

### 3.2.4: 2026-06-25

* Extend the local-date fix to the spending heatmap grid, the duplicate-check window and all server-side date defaults (new transactions, transfers, Synci imports, net worth and investment snapshots), removing the UTC off-by-one everywhere

### 3.2.3: 2026-06-24

* Fix a timezone off-by-one so a transaction dated today no longer shows as tomorrow: date labels and the new-transaction date use the Helsinki local date instead of UTC, which rolled to the previous day

### 3.2.2: 2026-06-24

* Show transfers in the transactions All tab, so a transaction reclassified as a transfer no longer disappears from the default view (still excluded from income and expense stats)

### 3.2.1: 2026-06-24

* Recognise a recurring person-to-person transfer as a transfer instead of income: the Synci sync now also learns transfer payees from already-confirmed internal transfers, not only from the edit dialog

### 3.2.0: 2026-06-23

* Focusing the amount field in the add or edit transaction modal selects its contents, so you can type over it
* Picking a payee from the suggestions in a transaction modal moves focus to the amount field
* Selecting an account on Transactions updates the URL to a pretty permalink (/transactions/account-name), so the view is shareable and restored on refresh
* The Transactions header balance is labelled "in budget" and sums only accounts that are not excluded from the daily budget
* Debts list shows two debts per row on desktop

### 3.1.0: 2026-06-23

* Fix the Ready to Assign badge reading the grey "all budgeted" state while still showing a rounded amount, by classifying the state from the value exactly as displayed
* Subscription payee matching can take a price per pattern, so payees that share a name but differ by amount only match the right subscription
* Add the real Runna logo (traced from the app icon) and its brand green to the shared brand icons
* Add a "+" on each budget group header to add a category straight into that group, opening the new-category dialog pre-filled with the group
* Make the new-category dialog's group field a filterable list of existing groups that still accepts a new group name
* Fix a savings goal linked to a budget category showing the lifetime sum of assignments as saved; it now reflects the category's current available balance

### 3.0.16: 2026-06-21

* Auto-categorize a transaction from a consistent payee + amount history (a fixed recurring payment) when adding or syncing, before falling back to the AI guess

### 3.0.15: 2026-06-21

* Add the Apple Music logo to the shared brand icons, so it shows its real logo (was a plain glyph) on subscriptions and bills

### 3.0.14: 2026-06-21

* Prefill a recurring expense from the last entry with the same payee (amount and description), falling back to the category when the payee has no history - keyed on payee first, not just the category

### 3.0.13: 2026-06-21

* Picking a category when adding an expense prefills the amount and description from the last expense in that category, speeding up recurring entries (both stay editable)

### 3.0.12: 2026-06-21

* Add a "Set balance to the bank balance" action to the account balance check, so a drifted balance can be corrected directly (deleting suspect transactions only closes the gap when it is a duplicate)
* Make the balance-check delete verify success before updating the panel

### 3.0.11: 2026-06-20

* Set the mobile metric info-icon gap to 10px

### 3.0.10: 2026-06-20

* Give the metric info icons a small 6px gap from their text on phones (the previous 4px read as nearly flush)

### 3.0.9: 2026-06-20

* Show the exact-amount tooltips on touch: tap an amount to reveal its precise value (they were hover-only, so never appeared on a phone), tap elsewhere to dismiss
* Move the metric info icons a little closer to their text on phones
* Stop a chart tap being canceled on iOS: a leftover "clickable" marking made the device synthesize a mousemove that dismissed the tap-driven tooltip

### 3.0.8: 2026-06-20

* Fix the touch chart tooltips so they stay visible after a tap (they were being cleared the instant the finger lifted, so nothing showed on a real tap); dismiss by tapping elsewhere, and desktop hover is unaffected

### 3.0.7: 2026-06-20

* Rework chart tooltips to trigger on touch: a tap (or drag) maps to the nearest data point and shows the tooltip directly, instead of relying on iOS Safari firing mouse events it does not produce on a tap. Live on the dashboard spending-flow, spending and cash-flow charts; remaining charts to follow

### 3.0.6: 2026-06-20

* Surface the real reason a receipt or statement scan fails (e.g. Claude not authenticated) instead of the scan silently doing nothing
* Show receipt scan errors in red in the add-transaction dialog, and make the attach button read "Loading, please wait..." while scanning
* Bring up chart tooltips on a single tap on touch devices (they only appeared on hover or drag before)
* Slightly larger chart tooltip text on phones
* Open an account's transactions on a single tap again (it had started needing a double tap)

### 3.0.5: 2026-06-20

* Focus the search box when a category or account picker opens, so you can type to filter immediately
* Make the account picker in the add-transaction modal searchable (type to filter accounts), matching the category picker
* Collapse closed accounts on the Accounts tab into a toggle (like hidden budget categories) instead of always listing them

### 3.0.4: 2026-06-19

* Add a category search box to the budget Move money and Fund target pickers (both the quick popovers and the inspector move dropdown) so a long category list can be filtered quickly
* Fix Age of Money freezing at the last YNAB sync in local mode; it now uses the live local runway (how long your money lasts) so it updates with cash and spending
* Shorten the budget category link dropdown placeholder so it no longer overflows the field
* Make the budget category link dropdown searchable, grouped by type (subscriptions, bills, debts, savings goals, investments)
* Deleting a category with transactions now asks which category to move them to and reassigns every transaction (retroactively) plus merges its budget there, instead of just hiding the category; a category with no transactions deletes directly

### 3.0.3: 2026-06-19

* Make budget filters pretty, path-based URLs (/budget/overspent, /budget/underfunded, /budget/available) so a filtered view is linkable, bookmarkable and survives a refresh
* Bump the smallest 11px UI and chart text up to 12px, and enlarge breakdown chart titles from 12px to 14px for readability

### 3.0.2: 2026-06-19

* Show overspent categories in the Overspent filter and budget view even when they are snoozed or hidden, so an unplanned overspend can always be seen and covered (previously a snoozed overspent category was counted but never listed, leaving the filter empty)

### 3.0.1: 2026-06-19

* Reflect the active budget filter in the URL (e.g. /budget?filter=overspent) so a filtered view is linkable, shareable and restored on load

### 3.0.0: 2026-06-19

* Add a "Your progress" chart on Investments showing your actual total value over time, a point added each time you save a value, beside the existing forecast (stacked on mobile)
* Show real investment profit (current value minus what you put in, with a percentage), tracking contributions via an "Added now" field at reconcile so market re-values are not counted as deposits

### 2.32.2: 2026-06-18

* Make the account edit a narrow right-to-left swipe (touch and mouse) revealing a purple edit pill flush to the edge with a rounded inner side; tap or click outside to close it, no hover behavior

### 2.32.1: 2026-06-18

* Make the account edit affordance a swipe everywhere: touch swipes the row, desktop hover peeks a recessed purple edit pill in from the side instead of overlaying the balance

### 2.32.0: 2026-06-18

* Link a budget category to a savings goal: the goal sets a by-date target and its progress is derived from what you assign, so assigning in Budget reflects in the goal
* Link a budget category to an investment, using its monthly contribution as the target (target and display only, no balance changes)

### 2.31.0: 2026-06-18

* Tap an account on the Accounts tab to open its transactions; swipe the row left or right to reveal an edit button (hover on desktop)
* Surface hidden categories that have spending or assignments in the budget view and the Overspent filter, with a Hidden badge

### 2.30.0: 2026-06-18

* Deduplicate Synci imports on the bank's own transaction reference so reconnecting a bank never re-imports transactions as duplicates
* Match learned transfer payees regardless of name word order so a reordered name is still recognised as a transfer, not income

### 2.29.0: 2026-06-17

* Categorise unmatched Synci inflows as Ready to Assign income instead of deleting them, so income is never silently removed and always counts in the budget
* Show owner, account name, custom name and the account number tail in the Synci account mapping so accounts that share a number are distinguishable

### 2.28.0: 2026-06-17

* Show the mapped account name instead of its raw id in the Synci account mapping
* Add a test-connection button to the Synci settings, showing the result in bold green when it works and bold red when it fails

### 2.27.0: 2026-06-17

* Render recurring due and income dates as real month-aware dates across the UI and AI prompts, so an impossible date like 31.6 never appears and day 0 means the last day
* Recognize a Synci inflow as an internal transfer when its payee was previously confirmed as a transfer, so own-account transfers from non-synced accounts stop importing as income
* Clamp day-of-month handling consistently in the dashboard, summary and chat budget logic

### 2.26.0: 2026-06-17

* Give the AI advisor full real-time context in local mode (balances, bills, daily budget, before-payday) instead of a stripped-down fallback
* Fix the advisor treating all-accounts net worth as the spendable balance, so it no longer reports a negative checking balance
* Show AI replies that finished while the app was backgrounded by refetching on focus, instead of only after a full reload

### 2.25.2: 2026-06-17

* Fix the mobile budget title cap not taking effect due to CSS source order and set it to 14 characters

### 2.25.1: 2026-06-17

* Cap the budget category title and hide its description on mobile so each row fits on one line

### 2.25.0: 2026-06-17

* Add a debt breakdown donut showing each debt's share, overall payoff progress and amount paid this month
* Track each debt's original amount and show percentage paid off with a per-debt progress bar
* Derive amount paid this month per debt from account transactions so it works without YNAB

### 2.24.0: 2026-06-17

* Pick a counterpart account when marking a transaction as a transfer, so it shows on both accounts with the matching leg
* Attach a late or orphaned Synci inflow to an already-marked internal transfer so a transfer's received leg is never dropped
* Reuse an existing opposite leg instead of creating a duplicate when adding the counterpart of a transfer

### 2.23.0: 2026-06-16

* Rank a payee's and description's most-used categories first in the category picker, under a Suggested heading, so re-selecting a category is faster

### 2.22.1: 2026-06-16

* Preselect the filtered account in the add dialog when the transactions list is filtered to one account

### 2.22.0: 2026-06-16

* Change a transaction's type between expense, income and transfer in the edit dialog
* Treat the internal-transfer category as a transfer everywhere, so a transaction marked as a transfer is excluded from spending and income
* Keep recent unpaired Synci inflows so a transfer's two legs can pair across separate syncs, dropping only ones older than 3 days, and never re-pair a confirmed transfer
* Remove the empty left gutter on the accounts list by positioning the drag handle so it no longer reserves space

### 2.21.0: 2026-06-14

* Notify on the dashboard when the bank sync is behind, so you know transactions may be missing
* Show labels instead of raw values in the preselected budget cadence and delete-destination selects
* Stop the dashboard from scrolling horizontally
* Render the category picker inline inside the modal so it is selectable and scrollable on mobile - it no longer dismisses, drifts, or selects a category while you touch-scroll the list
* Make the account balance larger on the accounts list and the transactions topbar

### 2.20.0: 2026-06-13

* Show and let you change the category per detected line in the attachment (batch) add, pre-filled by the AI guess
* Flag likely duplicate lines in the attachment add, both against existing transactions and repeats within the same import
* Suggest earlier descriptions in the description field, the same way the payee field suggests payees
* Turn the add dialog into add transaction with expense, income and transfer types
* Add income straight from the add dialog (lands in Ready to Assign)
* Add internal transfers between accounts from the add dialog
* Classify Synci internal transfers as transfers with an internal transfer category instead of leaving them as expenses
* Fix the mobile date picker so the calendar opens on tap instead of being unreachable
* Add a description field with clickable links to savings goals
* Stop the net worth chart from overflowing past the page's left edge
* Cover an overspent category from Ready to Assign even when nothing is left to assign, so covering works when everything is budgeted
* Reword and restyle the possible-duplicate warning to read like a transaction row with better contrast
* Use portal-based account dropdowns in the add dialog so they open on a single tap inside the modal
* Show payee and description suggestions in a portal so they are not clipped by the modal
* Add month navigation and an account balance topbar to the transactions view
* Hint the native date picker to start the week on Monday where the browser respects it
* Add an AI balance check to the edit-account modal: enter the real bank balance and it explains the difference over the last 7 days and lists likely duplicate transactions to delete on the spot
* Make the budget activity transactions clickable to open the transaction, and raise their date font to 13px
* Load each viewed month of transactions from the database so older months are no longer empty when navigating
* Pad the empty transactions state
* Make an account's transactions deep-linkable at /transactions/<account>, with a link to it from the edit-account modal
* Reveal the account reorder handle on hover like the budget page, and line up the day headers with the rows
* Add a plus on each day heading to add a transaction with that day preselected
* Add a duplicate check to the transfer add so an already-imported transaction cannot be re-entered as a transfer
* Colour the transactions account balance green when positive and red when negative
* Raise tooltip text to 13px so the heatmap and other tooltips are easier to read
* Use clearer Finnish wording for possible duplicates
* Show the account name instead of the raw id in the transfer account selects

### 2.19.0: 2026-06-13

* Filter the transactions list by account with budget-style filter chips
* Group the transactions list by day with a day heading so it is easy to scan when things happened
* Raise the list item meta and relative date font to 13px
* Open the add expense dialog from the dashboard entry reminder instead of navigating to the transactions page

### 2.18.0: 2026-06-13

* Drop the YNAB label from the savings goal category field and pick from local budget categories grouped under their category groups
* Create a new category straight from the savings goal picker when none fits
* Show the total still needed to fund this month's targets in the budget assign menu, below fund to targets
* Hide the age of money box on mobile when the uncovered overspending box is shown so the topbar fits on one row
* Stop the budget link picker from listing subscriptions, bills or debts already linked to another category

### 2.17.0: 2026-06-11

* Link budget categories to subscriptions, bills and debts: the link supplies the target and display name, and unlinking keeps all budget history
* Guess the transaction category live from the payee and description while typing, with a visible AI indicator and manual override that always wins
* Click an underfunded target pill to fund the remaining amount from ready to assign or another category
* Add an unfunded filter to the budget view showing targets not yet fully funded
* Base the spending pace bubble on discretionary spending only and make it deterministic across refreshes
* Speed up the dashboard with lazily loaded charts, timeout-guarded data fetches and a proper skeleton loading state
* Render the category picker in a portal so it floats above the modal instead of scrolling inside it
* Match Synci duplicates within a date window so booking and value date differences cannot double-import a transaction
* Harden security: fail closed without a session secret, secure cookies in production, login throttling and timing equalization, constant-time cron secret comparison, server-side session revocation, cross-site logout protection, outbound call timeouts and a tightened middleware matcher
* Upgrade Next.js to 16.2.9 and fix dependency audit findings
* Restyle the version footer and align its width with narrow page containers

### 2.16.3: 2026-06-11

* Make the loading state mirror the app shell - sidebar, top bar, and page placeholders where content lands - instead of a couple of stray blocks

### 2.16.2: 2026-06-11

* Never extrapolate the month-to-date spending burn into the month-end estimate; project remaining days only at the planned discretionary rate, so a late-synced or one-off past purchase cannot inflate the over figure

### 2.16.1: 2026-06-11

* Add a delete button to the transaction editor so a duplicate can be removed; it reverses the account balance and refreshes the dashboard
* Project month-end expenses at the planned discretionary rate instead of extrapolating month-to-date spending, so a late-synced or one-off past purchase no longer spikes the estimate

### 2.16.0: 2026-06-11

* Set the muted text colour to #828196 and raise all 10px font sizes to 12px for readability
* Add a grouped, budget-aware category picker showing each category's available amount to the add and edit transaction modals, replacing the plain dropdown
* Show the AI-guessed category in the add-expense modal so a wrong guess can be corrected before saving
* Let an expense be added to any account, with the linked account preselected
* Put the amount and date fields side by side and align the add and edit modals
* Make the uncovered box switch to the overspent filter on click, while the Cover button still opens its menu
* Base a filtered budget group header's totals on the rows actually shown, so it no longer displays a misleading available amount
* Show a pointer cursor on the available pills

### 2.15.1: 2026-06-11

* Fix Synci import filing a transaction on the polled account instead of its real account, which put one person's spending on another's account - attribute by the transaction's own account
* Use the transaction value date (when the purchase happened) instead of the booking date (when it later posted) so dates match the bank

### 2.15.0: 2026-06-11

* Make the net worth tab work without a YNAB connection, showing current net worth from live account balances and allowing snapshots in local mode
* Add the account name to each transaction in the budget activity popover and remove its horizontal scrollbar
* Warn about a likely duplicate when manually adding a transaction that matches an existing amount dated today or tomorrow
* Remove the brand initial icons from the bills list

### 2.14.0: 2026-06-11

* Add a save-by-date target type: set a goal amount and a date, and the monthly need is the amount still missing spread across the months left until that date
* Fix the horizontal scrollbar on the dashboard by bounding the chart grid tracks and chart wrapper so charts shrink to fit, instead of clipping the overflow
* Show the payee (Saaja) suggestions on mobile by replacing the native datalist with a custom dropdown, in both the add-expense and edit-transaction forms
* Keep the sticky budget topbar below the app top bar across iOS Safari toolbar states by deriving its offset from the app top bar height including the safe area
* Show hidden and snoozed categories only under the Kaikki filter, not in the overspent or money-available views
* Add a notice dot on the Budjetti nav item that stays until no category is overspent, refreshing live as you assign money

### 2.13.6: 2026-06-11

* Budget topbar on mobile: drop the side padding, keep the boxes on one line, and sit below the app top bar instead of behind it
* Show the commit hash in the version footer (vX.X.X-hash), move it into the content flow so it stays visible (including on mobile), and make it larger and more readable

### 2.13.5: 2026-06-11

* In local mode, stop importing inflows that do not match a household income source, so company client payments passing through a personal account no longer inflate balances or the daily budget

### 2.13.4: 2026-06-11

* Fix the budget columns on mobile by declaring the grid mobile-first, so the hidden activity column no longer leaves an empty track
* Restore the sticky budget topbar on mobile by moving the horizontal-overflow guard off the sticky element's ancestor onto the page scroller
* Compact the budget topbar boxes on small phones so they fit
* Add a per-debt actual balance history chart on the debts page
* Keep a debt's name and its must-pay toggle on one line instead of dropping the icon to its own row

### 2.13.3: 2026-06-11

* Stop the app flashing default English before the user's language loads by holding render until the locale is known, showing a loading skeleton
* Autocomplete the payee field on a new transaction from existing payees

### 2.13.2: 2026-06-11

* Fix Synci double-counting transactions after a YNAB cutover by matching duplicates on amount and date rather than account, since Synci and YNAB can hold the same transaction on different accounts
* Show the account before the category on the transactions list, for example the account name followed by the category name
* Add a small dim version label in the bottom-right corner linking to the public repository

### 2.13.1: 2026-06-10

* In local mode, count a Synci-imported inflow as income only when it matches a household income source, so company money passing through a personal account is not counted as household income
* Fix a stray "0" showing on a paused subscription card and dim the whole inactive card to 40% opacity
* Give the budget Assign button a roomier padding
* Add an uncovered-overspending box to the budget topbar with a red Cover button, covering all overspending from unbudgeted money or sending you to the overspent filter
* Close the budget Assign and Cover menus on an outside click (a backdrop trapped by the topbar blur never received the click)
* Make the all-budgeted Ready to Assign box more visible with a solid dark background
* Select the whole amount on every click in a category's assigned field, with a clearly coloured selection highlight
* Append operators to the existing amount when typing + - * / in a category field, so calculator expressions like 50+10 build correctly instead of replacing the number

### 2.13.0: 2026-06-09

* Import full YNAB history on the first sync (every month and transaction) so budget progress compares across years
* Persist per-category detail for every past month, not only the current one
* Store all accounts including closed ones with their real on-budget flag
* Seed each category's opening balance at cutover so accumulated savings and buffers stay exact in local mode
* Count transfers to off-budget accounts (investing, debt paydown) as category activity, matching YNAB
* Count categorised reconciliation and balance adjustments as category activity, matching YNAB
* Replay multi-year carryover with two bulk queries per category so the budget page stays fast
* Make local mode match YNAB to the cent for Ready to Assign, income and every category balance

### 2.12.0: 2026-06-05

* Run the dev server on port 3030 by default to avoid colliding with Mastodon on port 3000
* Hide the YNAB sync button live when YNAB is disconnected, without needing a refresh
* Fix native select dropdown options being white on white in dark mode
* Rename the auto-assign button to "Budjetoi automaattisesti" in Finnish
* Move the Age of Money chart to the dashboard as a single instance
* Click a category's available amount to move it to another category or back to Budjetoimatta, with an amount field
* Show each auto-assign option's amount and cap every mode at Ready to Assign so it never overbudgets; rename "Tavoitteet täyteen"
* Make the Budjetoimatta chip itself open the Assign dropdown (with amounts), YNAB-style
* Fix the horizontal scrollbar in the budget cover and move popovers
* Flip the budget cover and move popovers upward when there's no room below
* Show a local "money lasts X days" figure (cash on hand divided by recent daily spend) when YNAB's age of money is unavailable, so it works without YNAB
* Show Age of Money as a card in the dashboard net worth grid instead of a separate chart
* Put a translucent Budjetoi button inside the Budjetoimatta box (YNAB-style) instead of a faint chevron
* Show a pointer cursor on clickable available values
* Add automatic local data mode that uses Dough's own data when YNAB is disconnected and YNAB when connected
* AI features (chat, summaries, debt suggestion) work without YNAB by assembling context from local data
* Hide YNAB sync buttons and the "synced from YNAB" labels when YNAB is disconnected
* Import all transactions straight to Dough via Synci with transfer auto-pairing in local mode
* Add local categories with a management UI and direct add, edit and delete of transactions
* Add an accounts page to manage accounts without YNAB, with spending and exclude-from-budget toggles
* Accounts page shows only spending accounts with drag-to-reorder and red/green balances; debts and investments live on their own pages
* Editing an account balance records a reconciliation adjustment transaction so history stays consistent
* Manage debts and investments on their own pages without YNAB: add them, edit balance, interest and contribution
* Add a YNAB-style budget page with monthly allocations, carryover, targets and per-month snooze
* Add a category inspector with inline-editable name, group and description, breakdown, target editing and hide
* Show a save confirmation toast when editing a category name, group or description
* Style the budget topbar as a darker frosted glass bar that stays readable while scrolling
* Open dialogs with a centered blur fade instead of drifting in from the corner
* Rework budget drag-and-drop: the list no longer reshuffles mid-drag, a dashed placeholder marks the drop spot
* Drag a category into another group to move it between groups
* Use the rounding epsilon for the group total colour so it matches the rows
* Count refunds and other inflows toward a category so available reflects them like YNAB
* Rewrite a category's transaction history when it is renamed so its activity is not lost
* Cap move money and cover overspending at the source category's available balance
* Base Ready to Assign on the viewed month so prior-month leftover carries forward instead of vanishing
* Use YNAB's own per-month Ready to Assign and income, adjusted for local assignment edits; fall back to a per-month income model without YNAB
* Carry Ready to Assign forward into not-yet-synced future months so budgeting next month is seamless
* Delete a category from the inspector, moving any leftover money to Ready to Assign or another category first
* Cover an overspent category before deleting it; archive categories with history and remove unused ones outright
* Delete a category group from its header, keeping its categories without a group
* Show recurring bills with the same brand colours and icons as subscriptions via a shared brand module
* Set a category target per day, week, month or year; the amount is distributed into the month's need
* Add Auto-assign on the budget page: fund to targets, copy last month's assigned, or copy last month's spending
* Add an Age of Money box to the budget topbar using YNAB's own per-month figure (synced from YNAB)
* Add an Age of Money history line chart at the bottom of the budget page, with the current month as a dashed reference
* Backfill up to twelve months of YNAB month data including age of money on sync
* Date inputs now follow the configured date format with a themed calendar picker and a dark-mode icon
* Fix the native select dropdown chevron being cramped against the right edge
* Change a transaction's category from the edit dialog (writes back to YNAB and local data)
* Split a transaction across multiple categories from the edit dialog, with a live remaining amount and auto-distribute
* Show split transactions as one grouped row with the category breakdown; splits survive YNAB re-sync
* Synci: attribute income to the account it actually arrived on, not the income source's configured account
* Synci: skip importing a transaction that was already added manually (same account, amount and date)
* Synci: auto-categorize freshly imported expenses with the fast AI path, sharing one categorizer with manual add
* Make the AI model configurable per task in settings, tiered by demand
* Route categorizing through fast, cheap Gemini 2.5 Flash when a key is set (thinking disabled, ~0.4s), falling back to Haiku via the CLI
* Default demanding tasks (Dougie chat, receipt vision) to Claude Opus via the CLI, covered by the subscription
* Lower Ready to Assign when money is assigned to a future month, so budgeting ahead is reflected now
* Rename the fully-budgeted state to "Kaikki budjetoitu" and tidy the topbar sizing
* Snooze a category for the month into a collapsible snoozed group; its target stops counting that month
* Add move money and cover overspending between categories
* Add drag-and-drop reorder for categories and whole groups in the budget view
* Make the budget page usable on small mobile screens (320-540px)
* Pull category groups from YNAB and backfill them onto local categories
* Seed local monthly assigned amounts from YNAB allocations so the budget page reflects YNAB on cutover
* Add overspent and money-available filters with a cover-from popout on overspent amounts
* Click a category's activity amount to see the transactions behind it
* Load the transactions list with infinite scroll instead of rendering every row at once
* Restore visible keyboard focus rings for interactive elements and make transaction rows keyboard-operable
* Add a configurable date and time format setting and apply it to date labels
* Apply the app background gradient to the login screen
* Fix YNAB settings migration resurrecting a disconnected token

### 2.11.0: 2026-05-29

* Add household setting to hide AI summaries and debt suggestion everywhere via settings toggle

### 2.10.0: 2026-05-29

* Add automatic daily YNAB sync via cron with a configurable hour setting, default 6

### 2.9.0: 2026-05-27

* Add hide button on AI summary cards to mark individual summaries hidden in the shared database

### 2.8.0: 2026-05-22

* Add manual received and not-received toggle for income that overrides auto-match
* Recompute tomorrow budget from money actually left instead of spreading today's spend
* Show notice when daily budget falls below tight threshold with a button to the relevant settings

### 2.7.0: 2026-04-29

* Add per-income target account override so Synci routes income to the chosen YNAB account regardless of which bank account the deposit lands in

### 2.6.2: 2026-04-29

* Fix month status projection to use spent-so-far plus remaining instead of double counting bills and full month discretionary average

### 2.6.1: 2026-04-29

* Lock past day chart colors to earliest known snapshot when no per-day snapshot exists

### 2.6.0: 2026-04-27

* Add toggle to reserve next month's saving goal on payday when largest paycheck is at end of month
* Skip proportional saving deduction in next month when last cycle already reserved it
* Wire reservation through Dougie so chat advice matches dashboard math

### 2.5.8: 2026-04-20

* Snapshot discretionary target per day so past chart colors stop drifting
* Count bills as paid only when actually paid, not when due day has passed
* Dougie uses priority bills and debts in without-bills mode to match dashboard
* Dougie no longer states the daily budget is 0 euros when reservations compress it to zero

### 2.5.7: 2026-04-19

* Clamp due day to last day of month so day 31 incomes/bills work in shorter months

### 2.5.6: 2026-04-17

* Stop reserving obligations from current balance when upcoming income covers them

### 2.5.5: 2026-04-16

* Use real BookBeat serif B logo from brand wordmark

### 2.5.4: 2026-04-16

* Add BookBeat brand config with lilac color

### 2.5.3: 2026-04-11

* Fix 14-day budget window extending past intended range causing 0 budget
* Add pattern delete buttons to subscriptions and income pages

### 2.5.2: 2026-04-08

* Green border and checkmark overlay on past success days in savings streak

### 2.5.1: 2026-04-06

* Add No-IP brand config and traced SVG icon

### 2.5.0: 2026-04-06

* Spending trends compare same day of month between calendar months

### 2.4.0: 2026-04-05

* Add trends API endpoint with rolling 30-day comparison from local transactions DB

### 2.3.0: 2026-04-02

* Replace segment-based budget with rolling 14-day window using current balance only
* No future income projected in daily budget, recalculates when income arrives
* Proportional savings deduction based on window length
* Budget tooltip shows balance, window, must-pay, savings, upcoming bills, and with-bills budget
* Update Dougie and AI summary prompts for rolling window approach
* Dougie gets income timeline and conservative advice based on current balance
* Dougie knows about must-pay priority flags on bills, subscriptions, and debts
* Show total unpaid and must-pay amounts in Dougie context
* Add conservative advice rules to Dougie system prompt
* Add NextDNS brand config and SVG icon
* Exclude fixed costs (bills, debts, investments) from Dougie todaySpent
* Show today's fixed costs separately in Dougie context
* Only apply nowrap to short euro amounts in chat, not long bold headings

### 2.2.0: 2026-04-02

* Add must-pay priority flag to bills, subscriptions, and debts
* Priority items always included in budget calculation regardless of auto mode
* Priority toggle button in bill, subscription, and debt edit views
* Priority indicator icon in bill and subscription lists
* Show all unpaid bills total in daily budget note, consistent with Erääntyviä laskuja card
* Fix obligations text inline without line break
* Fix priority icon alignment for multi-line titles on mobile
* Add gap for debt priority button on mobile
* Show red dot and cross in savings streak when over budget
* Update streak message when over budget
* Fix spending flow chart start-of-month bubble clipping

### 2.1.0: 2026-04-01

* Migrate transactions to shared: one copy per YNAB transaction regardless of user
* Remove per-user duplicate transactions from database

### 2.0.3: 2026-04-01

* Sync transaction deletions from YNAB to Dough for all users
* Preserve all historical transactions, only check current month for deletions

### 2.0.2: 2026-04-01

* Fix spending flow chart left margin offset causing clipping
* Set spending flow overflow visible on all devices
* Add first-day dot position transform
* Use emoji flames in savings streak with greyscale for older days

### 2.0.1: 2026-03-31

* AI summary reads from local transactions DB for consistency with dashboard
* Use actual received income when higher than expected in AI summary
* Convert cross-month segment days to real dates in budget tooltip

### 2.0.0: 2026-03-31

* Budget calculation spans to next income across month boundary
* Exclude bill, debt and investment payments from daily budget spending
* Show upcoming obligations total with tooltip in daily budget note
* Bills, next income and bill count wrap to next month when current month is done
* Fix month estimate double-counting debt and investment payments
* AI summary includes next month obligations and fixes double-counting
* Share AI summary and debt suggestion cache across all household users
* Fix Finnish relative time in AI summary age display
* Synci income creates real YNAB transaction with proper ID and updates account balance
* Change "tilipäivään" to "seuraavaan rahapäivään"
* Fix Dougie daysUntilIncome and tomorrowBudget to span across months

### 1.13.0: 2026-03-31

* Synci sync only marks matched income as received in Dough, no direct YNAB creation
* Add deduplication for Synci transactions
* Automatic Synci income polling every 30 minutes

### 1.12.2: 2026-03-30

* Flip spending flow tooltip bubble to left side on mobile when near end of month
* Fix spending flow bubble clipping on desktop by allowing SVG overflow
* Fix mobile PWA topbar overlapping with iOS safe area
* Add grinning face emoji to chat reactions
* Show relative time since AI summary was fetched next to icon
* Fix Safari mobile auto-zoom on chat textarea focus
* Show who spent each transaction in Dougie context

### 1.12.1: 2026-03-29

* Sync closed account status from YNAB, hide closed accounts from settings and AI
* Fix duplicate transactions in heatmap and AI context when multiple users sync same YNAB budget

### 1.12.0: 2026-03-28

* Chat attachments are read-only by default, expense adding requires "lisää kulu" or "add expense"
* Smart account detection from receipts via AI matching to exact YNAB account names
* Fix chat loading indicator stuck forever when returning to chat
* Hero note reacts to remaining budget: different message when nearly used up vs plenty left
* Use past tense "oli" for today's budget when spending has occurred

### 1.11.2: 2026-03-28

* Redesign chat input: compact textarea with inline attach/expand buttons
* Fix textarea and send button vertical alignment
* Inline buttons stay pinned to top when textarea grows

### 1.11.1: 2026-03-27

* Add today's spending, remaining budget and tomorrow's budget to Dougie context
* Calculate today's spending from all transactions, not just last 10
* Reduce Dougie addressing user by name every message
* Dougie sees message reactions and who reacted
* Dougie reads all data from local DB for real-time accuracy
* Auto-trigger YNAB sync if cache is older than 2 hours when chatting

### 1.11.0: 2026-03-27

* Add Synci API integration for automatic bank income sync to YNAB
* Fetch bank accounts from Synci API with account-to-YNAB mapping in settings
* Poll mapped accounts for income transactions and create YNAB entries
* Income matched via payee patterns is marked as received in Dough
* Redesign savings streak card with flame icon matching other metric cards
* Show 7 days in savings streak
* Name the AI advisor Dougie, show in menu and chat bubbles
* Prevent amounts from breaking across lines in chat messages
* Fix typing indicator prepending bot name to user name
* Fix chat textarea scrollbar on mobile, auto-expand on input
* Add expand/collapse button for full-size chat input
* Increase chat sender name font size
* Add emoji reactions to chat messages with real-time sync
* Position reaction picker at top right of message bubble
* Improve reaction badge styling and hover states
* Add Slack-style tooltip showing who reacted with each emoji
* Heatmap updates in real time when expenses are added or synced
* Show all household transactions in heatmap, not just current user

### 1.9.4: 2026-03-25

* Show "Huomenna tulee rahaa" when 1 day until income instead of "1 päivää tilipäivään"
* Use period separator instead of center dot for income countdown
* Fix FAB add expense button not hiding on AI advisor page due to CSS specificity
* End heatmap at today instead of showing empty future squares

### 1.9.3: 2026-03-24

* Always show tomorrow's budget in daily allowance hero note
* Tomorrow's budget respects current bill inclusion setting

### 1.9.2: 2026-03-24

* Remove green square logic and today border from heatmap
* Use 90th percentile scaling for heatmap so rent does not wash out other days

### 1.9.1: 2026-03-24

* Replace app icon with donut chart icon, white on black with proper padding

### 1.9.0: 2026-03-24

* Add spending heatmap with 44 weeks of history, scrollable on mobile
* Add spending trends component showing daily category trend fact with percentage change
* Fetch and store 10 months of transaction history for heatmap
* Fix font-weight inheritance on daily allowance hero note numbers

### 1.8.3: 2026-03-24

* Show upcoming income as dashed striped bar on top of actual income in monthly cash flow chart
* Show 5 months in cash flow chart instead of 4
* Round top corners on income bars when no upcoming income is stacked
* Backfill monthly snapshots up to 5 months instead of 3
* Show 8 days in savings streak instead of 7
* Fix dialog form-stack having stray box-shadow and font-size rules
* Move account name closer to attach button in add expense dialog

### 1.8.2: 2026-03-24

* Add floating action button to add expenses from any page with full receipt/batch support
* Extract add expense dialog into shared DRY component used by both FAB and transactions page
* Hidden on transactions page which has its own add button

### 1.8.1: 2026-03-24

* Show current balance and days in daily budget tooltip alongside tightest segment
* Hide X axis from spending flow and net worth top charts for minimal look

### 1.8.0: 2026-03-24

* Fix net worth projection with correct component model tracking cash, investments, and debts separately
* Use snowball debt payoff matching Velat tab logic for net worth forecast
* Show actual years on net worth projection X axis, default to 10 year view
* Add breathing room and money timeline rules to AI advisor
* Apply bills inclusion setting to AI chat, summary, and daily budget consistently
* Fix tooltip font-weight inheritance from parent elements

### 1.7.4: 2026-03-23

* Fix bill auto-matching to not match previous month late payments as current month
* Respect manual paid/unpaid overrides in AI chat and summary context
* Distinguish bills from auto-charged subscriptions in AI context
* Add reasoning requirement to AI default guidelines
* Make investment chart color always reflect daily change

### 1.7.3: 2026-03-23

* Show excluded flag on accounts in AI context so advisor considers all accounts
* Increase form-stack gap, fix settings-account-list margin

### 1.7.2: 2026-03-23

* Make investment ticker chart color always reflect daily change
* Remove 24h TTL from AI summaries, cache forever until explicit refresh
* Add period to debt AI suggestion prompt text

### 1.7.1: 2026-03-23

* Add auto mode for bills in daily budget: includes bills when balance covers them, excludes when it does not

### 1.7.0: 2026-03-23

* Add savings streak tracker with animated fire/cross indicators for last 7 days
* Store daily budget and spending history in SQLite for accurate streak tracking
* Add configurable budget thresholds (tight/normal/good) with splurge warning in settings
* Add net worth growth projection with debt payoff, savings, and investment compound returns
* Add 5y/10y/20y range selector to net worth projection chart
* Add white-space nowrap to all formatted amounts to prevent orphaned currency
* Replace minimum daily budget with bills inclusion toggle for daily budget calculation

### 1.6.3: 2026-03-23

* Add bills inclusion toggle in settings under own daily budget card
* Show bill impact on daily budget when bills excluded
* Show total budget as first line in hero note
* Fix spending flow bubble using targetPerDay for over/under when dailyBudget is 0
* Fix daily budget double-counting overdue bills already reflected in account balance
* Fix double dot in hero note, remove em-dashes from dashboard text
* Fix decimal_places API passthrough
* Fix hero card tooltip clipping with overflow visible
* Link Dough logo to dashboard
* Emit SSE event on settings change so dashboard updates without page reload

### 1.6.2: 2026-03-23

* Add account exclusion from daily budget and available balance in settings
* Excluded accounts still count toward net worth but not daily spending calculations

### 1.6.1: 2026-03-23

* Add transaction edit modal with click-to-edit payee, amount, date, account, memo
* Save transaction edits to both local SQLite and YNAB API
* Fix cash flow chart using expected income instead of actual for current month
* Fix doubled transaction data caused by multi-user sync deduplication
* Fix CSS class collision between bill list-item and investment edit-item
* Auto-refresh transactions page on SSE events from other users
* Show AI thinking animation when returning to chat with pending response
* Move drag handle to right side after amount

### 1.6.0: 2026-03-23

* Add ticker field to investment overrides for linking accounts to stock/index symbols
* Add ticker API with Yahoo Finance scraping and 15-minute SQLite cache, all-time monthly data for MAX
* Show live stock price, daily change, and interactive chart per investment with 1W/6M/MAX range filter
* Add Seligson fund scraping with proxy chart data from related indexes
* Add drag-and-drop reordering of investment accounts with saved order
* Auto-calculate return % from ticker data when available
* Add investment projection chart and summary to net worth page
* Add notes to all three investment summary cards
* Serve investment data from SQLite instead of legacy JSON cache
* Fix Finnish typing indicator, separate typing and thinking translations
* Add no em-dash rule to AI chat default guidelines
* Show family spending in greeting even when personal spending is zero
* Always show savings amount in green in greeting
* Fix transaction unread indicator triggering from own transactions
* Rename debt-item/debt-edit CSS to generic list-item/list-edit for DRY consistency
* Add drag-and-drop reordering to debts list
* Enforce no em-dash rule in AI system prompt, not just guidelines
* Add weekday, day of month, and days remaining to AI chat and summary context
* Show AI thinking animation when returning to chat with pending response
* Auto-refresh transactions page on SSE events from other users
* Fix doubled transaction data caused by multi-user sync deduplication
* Fix CSS class collision between bill list-item and investment edit-item
* Move drag handle to right side after amount
* Add transaction edit modal with click-to-edit payee, amount, date, account, memo
* Save transaction edits to both local SQLite and YNAB API
* Fix cash flow chart using expected income instead of actual for current month
* Always show savings amount in green in greeting

### 1.5.4: 2026-03-23

* Cap personal budget suggestion at family remaining so it never exceeds available
* Persist new transactions to local SQLite immediately so all users see them without sync
* Refresh YNAB cache from SQLite on data changes so dashboard updates for all household members
* Hide zero spending from greeting, show savings message when something is spent
* Improve Finnish greeting wording

### 1.5.3: 2026-03-23

* Redesign net worth page with change summary, dynamic gradient chart, forecast line, and zero reference
* Move net worth to second position in sidebar navigation

### 1.5.2: 2026-03-23

* Add over/under diff as first item in spending flow chart tooltip
* Reorder spending chart tooltip: spent first, savings target second
* Reduce savings target dashed line opacity to 50%

### 1.5.1: 2026-03-23

* Fix mobile Safari chat zoom by setting textarea font-size to 16px
* Fix horizontal scroll in chat by adding overflow-x hidden
* Add chat pagination with load older button, show only current day by default
* Show most recent day's messages when no messages exist for today

### 1.5.0: 2026-03-22

* Persist YNAB transactions, accounts, month budget and categories to local SQLite on sync
* Serve all YNAB data from local database instead of API calls, minimizing rate limit usage
* Store YNAB category IDs locally for offline AI auto-categorization
* Only the sync button and budget list hit the YNAB API, everything else reads from cache
* Fix transaction upsert failing on partial unique index, always write legacy cache as fallback
* Fix sync button requiring double tap on mobile by clearing throttle on explicit press
* Fix sync relative time not updating after sync by reading syncedAt from data

### 1.4.1: 2026-03-22

* Rewrite daily budget as segment-based cash flow between income events, no salary assumption
* Fix daily budget using start-of-day balance so overspend carries forward to future days
* Fix AI seeing paid subscriptions as overdue by checking subscription payee matches
* Add budget calculation breakdown tooltip to daily budget hero card

### 1.4.0: 2026-03-22

* Show sidebar collapse as inline button when expanded, overlay on logo hover when collapsed
* Speed up sidebar collapse transition
* Pre-populate AI prompt fields with default instructions instead of empty placeholder
* Move sidebar collapse button to logo header area on desktop
* Hide chart Y-axis tick labels in privacy mode using mask() on all chart tickFormatters
* Remove must/want priority from savings goals, all goals are now equal
* Add markdown table rendering in AI chat and summary via remark-gfm
* Add F component for all euro amounts with styled tooltip showing exact value when decimals are 0, across all pages
* Add search cancel button to transactions search field
* Add inline edit and delete for payee match patterns with min/max amount fields in bills
* Show max 5 recent transactions on dashboard
* Show exact amount tooltip on hover when decimal places is 0 for dashboard metric values
* Privacy mode: hide chart axis numbers, obfuscate days until income, trend %, dates, counts, and chart tooltips
* Add Ultra.cc brand icon and subscription entry
* Add checking+savings card to net worth page
* Fix tanaan to tänään in date-utils

### 1.3.0: 2026-03-21
* Extract correct dates from receipt images: handle relative dates (Tänään, Eilen), grouped headings, Finnish date formats
* Pass transaction dates to YNAB in both batch add and chat auto-add
* Redesign expense modal: multi-transaction batch view from receipts, per-transaction account selection, title case payee normalization
* Make dialog content scrollable when taller than viewport on small devices
* Add Claude (Anthropic) and Apple iCloud brand icons and colors to subscriptions
* Extract account name from receipt images for YNAB account routing, fall back to user default
* Support multiple transactions from single receipt/image in both chat and expense modal
* Match mobile chat textarea height to stacked button height
* Add official Netflix and Spotify SVG brand icons to subscriptions
* Set autoComplete off on all inputs by default to prevent password manager popups
* Add amount range (min/max) to payee matching for distinguishing same-payee different-amount bills/incomes
* Add subscriptions page with brand-styled cards, payee matching, paid/overdue detection
* Include subscriptions in dashboard calculations, daily budget, month status, and AI context
* Add payee matching to income edit dialog (same as bills)
* Show PDF preview in both expense modal and AI chat instead of just a badge
* Always show days until next income in hero card note
* Increase personal greeting text to 18px
* Only show transaction indicator for expenses added by other users
* Move chat attach button next to send button, stack vertically on mobile
* Add desktop chat margin top and bottom with adjusted viewport height
* Add account notes in settings for AI context (e.g. "buffer account", "emergency fund")
* Pass account names, balances, and notes to AI chat and summary
* Fix PDF upload: use document content type instead of image for application/pdf
* Exclude bill payments from today's spending so they don't reduce "tänään jäljellä" (already in daily budget simulation)
* Add savings goals page with must-have/want-to-have priorities, progress tracking, YNAB category linking, and include/exclude toggle
* Pass savings goals to AI chat and summary for context-aware advice
* Fix privacy mode: digits replaced with bullet chars via fmt(), summary shown as skeleton lines, € symbol preserved
* Scope all button hover styles behind @media (hover: hover) to prevent sticky states on mobile
* Remove all focus outlines and rings globally to prevent sticky highlights after tap
* Add privacy mode toggle (eye icon) in topbar and sidebar to mask all sensitive data for screenshots
* Cache debt AI suggestion to DB for 24 hours, load on page mount
* Fix debt AI suggestion refresh button margin with ai-summary-actions wrapper
* Add white-space nowrap to AI summary and chat amounts to prevent orphan € symbol
* Require due day for debt overrides, disable save without it, skip due_day=0 in all calculations
* Fix daily budget cash flow: obligations due on/after salary day are covered by salary, skip debts without due date. Extracted shared calculateDailyBudget helper (DRY)
* Apply time-window cash flow simulation to dashboard, AI chat, AI summary, and spending flow chart

### 1.1.0: 2026-03-20

* Make Kuukauden tilanne info tooltip work on mobile tap
* Add white-space nowrap to all euro amount elements to prevent orphan € on own line
* Fix spending flow chart and spending chart to show discretionary spending only (excluding bills/debts/investments)
* Fix daily budget to subtract unpaid bills, debt payments, and investments from balance before dividing by days
* Force Claude Opus model for all AI features (chat, summary, debts, categorization, receipt parsing)
* Fix greeting to hide household remaining when same as personal, fix label to "jäljellä"
* Add blur glass effect to mobile top bar with backdrop-filter
* Tint dark theme backgrounds with subtle deep purple-black
* Fix AI chat messages not appearing by adding fetch response fallback with dedup
* Remove chat page heading, make chat full height with margins
* Reduce spending flow circle size, adjust tooltip position
* Add info tooltip to "Kuukauden tilanne" card explaining the calculation
* Add due day field to debt overrides, show in debts page, pass to AI chat, summary, and debt suggestion
* Fix chat image thumbnails not loading from DB when revisiting chat
* Fix AI to naturally confirm added expenses instead of saying it cannot add them
* Trigger YNAB sync after adding expense from chat so it shows in dashboard
* Fix mobile chat height to account for topbar
* Remove gap from AI summary action buttons
* Increase spending flow dashed line opacity slightly for better visibility
* Add PDF support for receipt uploads in both expense modal and AI chat
* Auto-add expense to YNAB when image is sent in AI chat
* Show uploaded image thumbnail in chat message bubbles, persisted to DB
* Fix AI daily budget to match dashboard, keep after-bills number as secondary context for affordability questions
* Include today's expected income in daily spendable calculation, skip already-matched income
* Fix add expense button style consistency, remove AI category help text from modal
* Dim green target and grey projection dashed lines in spending flow chart
* Fix dashboard grid: month status span 2, other metric cards each 1 column on desktop
* Add receipt image recognition via Claude CLI to expense modal with auto-fill payee and amount
* Add image attachment to AI chat for receipt/document analysis
* Auto-detect YNAB account from user profile, remove account dropdown from expense modal
* Add name-based account routing: memo mentioning another user routes to their account
* Move sync button to left of add expense button, make button style consistent with other pages
* Fix mark unpaid button to override YNAB auto-match by storing explicit is_paid=0
* Add spending flow hero chart with gradient line, projected spending, savings target, and status bubble
* Change savings target label to "Vakaa talous" in Finnish
* Add monthly snapshots table for historical spending data, backfill 3 months on first sync
* Replace spending chart budget line with green savings target dashed line
* Show 4 months in cash flow chart (current + 3 historical)
* Pass monthly history to AI summary and chat for month-over-month comparisons
* Remove right padding on AI summary last action icon
* Move personal budget share to per-user profile setting so each user can have their own %
* Show suggested personal amount and household remaining in greeting
* Fix bills due card to include overdue unpaid bills, not just future ones
* Add comprehensive README.md with install guide, architecture, contributing, and documentation links
* Pre-calculate available-before-payday and daily spendable in AI chat to prevent treating future salary as available
* Align AI summary calculations with dashboard: saving goal in daily budget, debt/investment payments in expenses, matching discretionary rounding
* Add global decimal places setting (0-2) in settings, default 0 for whole euros
* Strip markdown formatting from copied text in AI summary and chat
* Fix Y-axis clipping on all charts by removing negative left margin and widening axis
* Add copy button on AI advisor assistant bubbles
* Add investments, debt details, and savings goal to AI chat, summary, and debt suggestion prompts
* Include debt installments in month status expense projection
* Move month status card right after hero, before available balance
* Add investments page pulling accounts from YNAB with editable monthly contribution and return %, compound growth projection chart
* Include investment monthly contributions in dashboard month status calculation
* Color income green and expenses red in month status sub label
* Fix month status projection to separate bills from discretionary spending

### 1.0.0: 2026-03-19

* Change bill due text to "Erääntyy X. päivä" in Finnish
* Fix greeting value colors to only apply to euro amounts
* Align sidebar collapse button to left
* Show euro coin favicon when sidebar is collapsed
* Show YNAB error message on dashboard instead of generic connect prompt
* Fix transaction unread indicator to only trigger on manual expense adds
* Fix SSE circular reference error
* Show 0 in hero when overspent with colored note amounts
* Fix Y-axis with k suffix for thousands
* Remove hover background change on cash flow card
* Fix income edit button order (Poista left, Tallenna right)
* Add month status reasoning with income and projected expenses
* Add comprehensive documentation: setup guide, features, API reference
* Update architecture docs with database tables, data flow, AI integration
* Add manual paid/unpaid toggle button on bills (circle checkmark)
* Show actual vs expected amount diff when paid amount differs from bill amount
* Store manual paid status per bill per month in bill_manual_status table
* Emit SSE events from income API for real-time dashboard updates
* Add AI auto-categorization for added expenses via Claude CLI
* Add description/memo field to expense form
* Add categories API for YNAB category list
* Merge hero card today spent and remaining into single line
* Add unread indicator dot on transactions sidebar when data changes
* Fix Finnish: "Kuukausitulot", "Näkyy tilillä", "Suurimmat kuluerät", "perhe yhteensä"
* Remove "guaranteed recurring" card from income page, keep single total
* Add income amount history tracking for variable income averages
* Show average amount on income list when 2+ months of history exist
* Remove recurring badge from income list items
* Fix dashboard grid by moving today remaining into hero card
* Remove hardcoded home directory path from claude CLI fallback
* Fix Finnish translations: "Varma kuukausitulo", "perhe yhteensä", "Suurimmat kuluerät"
* Add CLAUDE_PATH to env example
* Audit and clean sensitive data for open source readiness
* Make income, bills, net worth shared across all household users
* Remove user_id filters from income, bills, net worth API queries
* Fix chat clear to delete all shared messages
* Fix AI summary and chat to use all household income and bills
* Fix settings input width to fill available space
* Add "Today remaining" card showing daily budget minus all household spending
* Fix personal greeting to show personal + household spending separately
* Daily budget remaining subtracts ALL household spending, not just personal
* Bold and colorize monetary amounts in AI chat with indigo
* Use comma decimal separator in all AI prompts
* Fix AI to not mislead about income timing (salary at end of month)
* Fix metric card value font sizes to be consistent across all dashboard cards
* Fix AI advisor by removing unsupported --no-input flag from claude CLI call
* Make category breakdown pie chart larger (200px, bigger radii)
* Replace burger menu icon with PanelLeft for modern look
* Reduce mobile page padding for better space usage
* Align mobile top bar button more to the left
* Fix transaction amount spacing (remove space between sign and number)
* Remove all hardcoded demo data from bills, income and debts pages
* Add AI financial summary to dashboard with daily cache and manual refresh
* Support both English and Finnish summaries stored separately
* Fix euro sign rendering as \u20AC escape in chart tooltips and page components
* Add persistent chat messages saved to SQLite database
* Load chat history on page mount, save new messages automatically
* Add clear chat button with trash icon
* Fix pie chart legend overlap by adding gap, truncation and nowrap on amounts
* Make pie chart larger on mobile (220px)
* Increase legend amount font weight to 600
* Fix spending chart by filtering out transfer transactions between accounts
* Fix spending chart Y-axis width to prevent truncated labels
* Fix spending chart budget line to use actual spending pace instead of inflated total
* Add global .icon-sm utility class for consistent small icon sizing
* Fix Finnish translation for bills still due ("Erääntyy ennen kuun loppua")
* Fix Finnish debt subtitle ("Seuraa ja lyhennä velkojasi")
* Normalize all currency values to xxxxx.xx € format across all pages
* Fix NaN% in debts progress when no debts exist
* Sync debts from YNAB otherDebt type accounts automatically
* Add sync button and relative last sync time to dashboard header
* Make pie chart fill container (320px max, radii 85/140)
* Move sync time next to button in compact format
* Add net worth section to dashboard with investments, accounts and debts breakdown
* Add investment account list from YNAB otherAsset accounts
* Add netWorth, accounts, investments i18n keys for EN and FI
* Replace chat spinner with bouncing dots typing indicator
* Remove chat clear/trash button
* Don't save error messages to chat history
* Add polling so AI response persists even if you navigate away
* Save AI chat responses to database server-side for reliability
* Increase claude CLI timeout to 120 seconds for both chat and summary
* Switch from Outfit+Inter to Geist font family for modern 2026 aesthetic
* Update color palette to indigo/violet primary with deeper dark theme
* Add glassmorphism card styling with backdrop blur and subtle borders
* Add tabular-nums and tighter letter-spacing on all metric values
* Update all chart colors to match new palette
* Update login page to use new theme tokens and cleaner styling
* Fix AI chat and summary by piping prompts via stdin instead of CLI arguments
* Fix pie chart category rendering with fixed donut container dimensions
* Redesign to 2026 minimal aesthetic inspired by Linear/copilot.money
* Remove all icon background boxes, use bare colored icons everywhere
* Remove visible card borders, use transparent/glass backgrounds
* Make daily budget hero number larger (3.5rem desktop) with tighter letter-spacing
* Add uppercase small-caps labels with letter-spacing on all section headings
* Add tabular-nums and font-variant-numeric across all metric values
* Make legend dots square (2px radius) instead of circles
* Reduce all mobile card padding for tighter layout
* Update page headings to be larger and bolder
* Simplify button hover to subtle glow instead of complex inset shadows
* Filter transfers from income calculations in dashboard, chat and AI summary
* Add copy-to-clipboard button on AI summary card
* Fix duplicate net worth heading, follow hero design pattern
* Fix Finnish translation "Tulonlähteet"
* Add net worth page with snapshot history and area chart
* Add net worth nav item to sidebar
* Add net_worth_snapshots table to database
* Format debt-free time as Xv Xkk when over 12 months
* Fix cash flow chart Y-axis width to prevent truncated labels
* Fix net worth hero value line-height and spacing
* Wire income sources page to SQLite with CRUD API
* Add burn rate metric (daily spending rate) to dashboard
* Add projected month-end balance to dashboard
* Improve AI summary with burn rate, projected balance, and living-above-means detection
* Fix income page to load from database and persist form submissions
* Separate user settings (language) from household settings (YNAB, saving rate)
* Add household_settings table for shared settings between users
* Migrate YNAB credentials from user table to household settings automatically
* Add saving rate setting with monthly goal deducted from daily budget calculation
* Add transfer filter and yellow badge to transactions page
* Hide transfers from "all" view, show with dedicated filter button
* Auto-take net worth snapshot on every YNAB sync
* Fix spending chart Y-axis width and margins
* Enhance debts page with live YNAB data, editable interest rates and payments
* Add debt_overrides table for manual interest rate and payment adjustments
* Add AI debt payoff suggestion with refresh button
* Show YNAB monthly targets and actual payments per debt
* Fix logout by using window.location.replace
* Fix AI summary refresh button with type="button" and Safari clipboard fallback
* Fix global focus ring to use indigo instead of white
* Enlarge AI summary button tap targets
* Add YNAB payee matching system for income sources
* Support multiple payee patterns per income source (regex supported)
* Auto-match transactions to income sources on YNAB sync
* Show green "Received" badge on matched income sources
* Skip already-received income from upcoming calculations on dashboard
* Add link button to income list items for managing payee patterns
* Add payee_matches and monthly_matches tables
* Add household profile setting for AI context (family size, kids, etc)
* Feed household profile to all AI prompts (summary, chat, debt suggestion)
* Treat "Starting Balance" and "Reconciliation Balance Adjustment" as transfers
* Extract shared isTransfer helper to transaction-utils.ts
* Fix household profile save button with explicit type="button"
* Feed recurring bills and due dates to AI summary and chat prompts
* Remove debt details from default household profile placeholder
* Add inline editing for income sources (name, amount, day)
* Add delete button for income sources
* Support day 0 as "last day of month" for income expected date
* Update income API PUT to support full field editing
* Relax expected_day constraint to allow 0
* Move all AI prompts to editable settings stored in DB
* Add AI prompts section in settings with chat, summary and debt instruction editors
* Clear field to restore default prompt
* Fix income list layout with separate toolbar row for edit/link/delete buttons
* Fix all remaining white focus rings with global !important override
* Add "Lisää puuttuva kulu" button to transactions page for adding expenses to YNAB
* Add YNAB accounts API for account selector dropdown
* Fix duplicate AI chat messages by removing client-side assistant message save
* Reduce Y-axis width and left margin on all charts for tighter left alignment
* Remove duplicate net worth title on net worth page
* Add markdown rendering for AI chat assistant messages
* Fix chat scroll overflow with min-height: 0 on messages area
* Filter transfers from dashboard recent transactions widget
* Fix debt list color showing green instead of red on dashboard
* Fix net worth chart Y-axis to show negative values with wider width
* Fix chat scroll-to-bottom on load
* Clear duplicate chat messages
* Add SSE (Server-Sent Events) real-time system for instant updates across all clients
* Add in-memory EventBus singleton for broadcasting events between API routes and SSE connections
* Add useEvent hook for subscribing to SSE events from any component
* Replace chat polling with SSE for instant message delivery
* Replace sidebar unread polling with SSE event-driven counter
* Add SSE listeners to YNAB context for auto-refresh when any user syncs
* Broadcast chat messages, typing indicators, sync completions, and data updates via SSE
* Add real-time documentation in docs/real-time.md
* Differentiate chat bubbles: self (right, solid), other user (left, warm amber), AI (left, cool neutral)
* Show sender name only on other users' bubbles, not on own
* Overhaul bills with overdue detection, paid status from YNAB matching, and amount history
* Show "Myöhässä" badge when bill due date has passed without matching YNAB transaction
* Show "Maksettu" badge when bill is matched to YNAB transaction this month
* Show average amount below bill amount when 2+ months of history exist
* Add tap-to-edit on bills with name, amount, due day, category, and payee matching
* Track bill amount changes in bill_amount_history table for averages
* Feed bill paid/overdue status to AI summary and chat advisor
* Add list-item-body grid layout with 4px gap
* Bills page auto-refreshes via SSE on data changes
* Add name field to user profile settings
* Add linked accounts selection (checkboxes for YNAB accounts)
* Add household size setting for personal budget calculation
* Add personalized greeting on dashboard with today's spending and personal budget
* Add profile API for name and linked accounts management
* Fix AI summary to not mislead about income vs expenses when salary comes late in month
* Fix chat paragraph spacing (0.25rem instead of 0.5rem)
* Fix chat avatar border-radius to match bubble (1rem)
* Fix AI typing indicator avatar to use correct data-type attribute
* Fix match pattern input sizing and remove extra padding-left

### 0.2.0: 2026-03-18

* Replace Tailwind CSS with custom SMACSS-derivative CSS framework
* Create theme, base, animations, state, layout foundation CSS files
* Create CSS modules for all 17 UI components
* Create CSS modules for dashboard, chat, and page components
* Migrate app-shell and sidebar to semantic `.l-` layout classes
* Migrate all UI components from Tailwind utility classes to module CSS
* Remove CVA (class-variance-authority), use `data-variant` and `data-size` attributes
* Simplify `cn()` utility to use `clsx` only, remove `tailwind-merge`
* Migrate all page components (dashboard, transactions, bills, income, debts, settings, chat) to custom CSS
* Extract login styles from globals.css to `modules/login.css`
* Remove globals.css, Tailwind PostCSS plugin, components.json
* Uninstall `tailwindcss`, `@tailwindcss/postcss`, `tailwind-merge`, `tw-animate-css`, `shadcn`, `class-variance-authority`
* Fix login form on Safari iOS by using uncontrolled inputs with FormData to handle autofill
* Fix Safari iOS login redirect by using window.location instead of router.push
* Fix Safari iOS cookie not persisting by removing Secure flag (HTTPS handled by Cloudflare tunnel)
* Add mobile responsive layout with hamburger menu and off-canvas sidebar
* Make all page grids, dashboard cards, lists, and charts stack on mobile
* Reduce padding and hide list icons on small screens for better space usage
* Make category breakdown legend stack below donut on mobile
* Add iOS safe area viewport-fit and tap highlight removal
* Fix CSS specificity for card, badge, input, and button overrides using compound selectors
* Fix YNAB settings to show budget ID field when connected
* Add disconnect YNAB button in settings
* Add `ynab_budget_id` to session user profile
* Fix update API to handle clearing YNAB token and budget ID
* Remove all static inline styles, replace with CSS classes per CLAUDE.md rules
* Add architecture and CSS framework documentation
* Fix mobile proportions: increase card padding, hero text size, list item spacing, show list icons on mobile
* Complete Finnish translations for all page components, dashboard, chat, settings, and UI labels
* Add ~60 new translation keys covering bills, income, debts, settings, chat errors, and dashboard labels
* Add proper CSS reset for buttons, inputs, headings (missing from Tailwind Preflight replacement)
* Increase button, input, and select sizes for better touch targets
* Increase metric card value font size from 1.5rem to 1.75rem
* Fix sidebar logout button rendering as white by resetting native button styles
* Wire real YNAB data to dashboard replacing all demo data
* Wire real YNAB data to transactions page
* Add YNAB context provider for shared data across all pages
* Add auto-sync on app load when YNAB is connected
* Show relative dates on transactions (today, yesterday, 3 days ago)
* Rewrite YNAB client to use REST API directly for reliability
* Fix available balance to show checking+savings total instead of YNAB toBeBudgeted
* Fix AI chat by resolving claude CLI path and wiring real YNAB data as context
* Remove all hardcoded demo data from chat API route
* Fix daily budget to use checking+savings balance instead of YNAB toBeBudgeted
* Unify metric card value font sizes across mobile and desktop
* Replace dollar sign favicon with euro coin icon

### 0.1.0: 2026-03-18

* Wire i18n locale context so language switch updates sidebar and all page headings live
* Add YNAB budget ID field to settings page
* Load user settings from database on page load so they persist across refreshes
* Wire sync now button to call YNAB sync API with user's token
* Fix card gap between header and content in settings cards
* Add copilot.money style button hover effects with glow and scale
* Fix manifest.json redirect by excluding static files from auth middleware
* Fix chart width/height warnings with mounted check wrapper
* Fix cash flow chart tooltip cursor for dark theme
* Wire YNAB connect button to save token to user profile
* Wire language select to persist preference
* Remove display name field from settings
* Use sentence case for all headings and labels
* Use European style euro format with space before sign
* Remove comma thousand separators from numbers
* Make settings card headings more compact
* Add user profile update API endpoint
* Fix better-sqlite3 Node version mismatch by pinning systemd service to nvm Node v22
* Add better-sqlite3 to serverExternalPackages in next.config.ts
* Add Outfit font for headings, Inter for body text
* Add favicon with white $ on midnight blue background
* Use stronger generated passwords for users
* Fix font not loading by setting Inter directly in theme
* Fix manifest.json syntax error by removing missing icon references
* Remove logo avatar and branding from login and sidebar
* Redesign login page to match copilot.money style
* Update default seed usernames
* Replace Supabase with local SQLite database and cookie-based auth
* Switch AI chat from Anthropic API to claude CLI for Claude Max usage
* Add seed script for creating users
* Initial release of Dough personal finance app
* Add dashboard with daily budget, spending chart, category breakdown, cash flow and recent transactions
* Add AI financial advisor chat
* Add transactions page with search and filters
* Add recurring bills management with due date tracking
* Add income sources tracking with expected dates
* Add debt tracker with snowball and avalanche payoff strategies
* Add settings page with profile, language and YNAB connection
* Add YNAB API client for budget, transactions and month data sync
* Add English and Finnish language support
* Add dark theme inspired by copilot.money design
* Add PWA manifest for home screen installation
