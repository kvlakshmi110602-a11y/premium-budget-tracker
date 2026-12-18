# Premium & Budget Tracker

An accessible, full-stack sample project by **Venkata Lakshmi Kothapalli** (Full Stack Developer) that tracks sample income, everyday expenses, and insurance premiums in one monthly view — with **fictional sample data only**. No real customer, employer, or proprietary data.

![Architecture diagram](docs/architecture.svg)

## Features
- Monthly summary cards: income, expenses, net, total insurance premiums (and premiums as a % of income), and savings rate
- Spending-by-category bar chart with exact dollar values in text beside every bar (never color-only)
- Budget-vs-actual table per category with remaining amount, percent used, and an explicit "(over budget)" label in text
- Transaction list with month, category, and text-search filters; add and delete transactions
- Server-side validation on every write — the API never trusts the client: description, category/type consistency (only the Income category can be income), amount range, and a valid date
- Accessible UI (WCAG): every field labelled, `role="alert"` error summary that receives focus, live-region summary and results, visible focus, chart described for assistive tech
- REST API with JSON validation and a payload-size guard; new sample transactions get `TXN-####` IDs
- Shared budget logic (`lib/budget.js`) used by the API and covered by tests

## Tech stack
React.js, TypeScript, JavaScript (ES6+), HTML5, CSS3, Node.js (built-in `http` REST API), REST APIs, WCAG accessibility. Tests use Node's built-in test runner; the same logic is structured for Jest / React Testing Library in a larger app.

## Architecture / flowchart
```mermaid
flowchart LR
  A[React + TypeScript tracker<br/>summary cards · chart · filters] -->|GET /api/summary?month=| B[Node.js REST API]
  A -->|GET/POST/DELETE /api/transactions| B
  B --> C[Budget logic<br/>totals · premium share · budget vs actual]
  C --> D[(Fictional sample<br/>transactions)]
  C --> E[Automated tests]
  C -->|field errors or TXN id| A
```

## Run it (zero install)
```bash
node server/server.js
# open http://localhost:3005
```
The Node server serves a demo page (`public/index.html`) plus the API, so it runs with no dependencies. The React/TypeScript source for the same tracker lives in `src/` (`App.tsx`, `components/BudgetTracker.tsx`, `types.ts`).

Try it: December 2026 starts with premiums at $481 — already over the $450 sample premium budget, so the table flags it in text. Search "premium", add the pre-filled dental premium, and watch the summary, chart, and budget table update; delete a row to see them move back.

## API
- `GET /api/meta` — categories, types, monthly budget targets
- `GET /api/transactions?month=YYYY-MM&type=&category=&q=` — filtered sample transactions, newest first
- `POST /api/transactions` — add → `201 { ok, transaction }` or `422 { ok: false, errors }`
- `DELETE /api/transactions/TXN-####` — remove → `200 { ok, removed }` or `404`
- `GET /api/summary?month=YYYY-MM` — income/expenses/net, premiums, premium share of income, savings rate, category totals, budget status
- `GET /api/health` — `{ status: "ok", sampleDataOnly: true }`

## Tests
```bash
npm test   # node --test tests/budget.test.js
```
Covers monthly totals, premium-share and savings-rate math, over-budget detection, month/type/category/search filtering, empty-month divide-by-zero safety, validation rules, add/delete round-trip with rounding, and that invalid writes do not mutate data.

## What this demonstrates
Derived financial state in React with TypeScript types (summary, chart, and budget table all computed from one transaction list), client + server validation from one shared rule set, money math with rounding at the edges, accessible data visualization (values in text, not just bars), and REST CRUD with proper status codes — the core patterns behind consumer finance and insurance premium dashboards.
