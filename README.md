# CloudWise — Problem 2

CloudWise is a JavaScript/Next.js service-model and cost advisor for the Cloud Hackathon 2026. It uses a fictional ABES Cloud rate card; every estimate is simulated and is not a real cloud bill.

**Roll number:** 2503201001111  
**Problem number:** 2  
**Live URL:** Not deployed from this workspace  
**GitHub URL:** Not available; this workspace is not a Git repository.

## Features

- Editable 24-hour workload curve, four templates, offline rule-based description fill, and friendly input validation.
- Reasoned IaaS/PaaS/SaaS and public/private/hybrid recommendations with a `/how-we-decide` explanation.
- Monthly costs for on-demand IaaS, reserved IaaS, PaaS, SaaS, and on-premise.
- One-hour-delay elasticity simulation, SLA breaches, fixed/elastic costs, and charts.
- Database-backed scenario save/list/open and shareable comparison links (requires PostgreSQL).
- `POST /api/estimate` and database-independent `GET /health`.
- Bonus: break-even chart, mixed reserved/on-demand plan, client-side PDF export, and offline natural-language form fill.

## Technology

Next.js App Router, JavaScript, React, Tailwind CSS, Recharts, jsPDF, and `@neondatabase/serverless` for PostgreSQL.

## Run locally

Requirements: Node.js 20.9+ and npm.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. Calculation and API features work without a database. Saving, listing, comparing, and opening saved scenarios require a Neon or Supabase PostgreSQL connection.

## Environment variables

| Variable | Required | Meaning |
|---|---|---|
| `DATABASE_URL` | For scenarios | PostgreSQL connection string; set locally in `.env.local` or in the Vercel project settings. |
| `ROLL_NUMBER` | No | Health response roll number; defaults to `2503201001111`. |
| `VERCEL_GIT_COMMIT_SHA` | No | Supplied by Vercel; health response uses `local` otherwise. |

Never commit `.env` files. `.env.example` contains placeholders only. Do not enter payment card details or activate a paid cloud plan.

## API

### `POST /api/estimate`

Required JSON fields are non-negative numeric `users`, `storageGB`, `dataOutGB`, and boolean `osControl`, `dataOnCampus`. Optional `trafficCurve` must have exactly 24 non-negative numbers. When omitted, the API uses the same fixed 24-hour curve as the form. Optional fields: `appName`, `publicTraffic`, `customCode`, `readyMadeSoftware`, `sharedInstitutions`, and `instanceCapacity` (`100`, `200`, or `400`).

```powershell
curl.exe -X POST http://localhost:3000/api/estimate `
  -H "Content-Type: application/json" `
  -d '{"users":800,"storageGB":100,"dataOutGB":50,"osControl":true,"dataOnCampus":false}'
```

The response contains `recommendation.serviceModel`, `recommendation.deploymentModel`, `recommendation.reasons`, plain numeric totals in `costs.onDemand`, `costs.reserved`, `costs.paas`, `costs.saas`, and `costs.onPremise`, plus itemized `breakdown` values and a `cheapest` key. Invalid JSON or invalid/missing required fields returns HTTP 400 with `{ "error": "..." }`.

### `GET /health`

Returns `{ "status":"ok", "rollNumber":"2503201001111", "problem":2, "problemNumber":2, "commit":"local" }` by default. It does not query the database.

### Scenarios

- `POST /api/scenarios` with `{ "name":"Demo", "input": { ...estimate request fields } }` recalculates and saves the input and result, returning an id and `/scenario/{id}` URL.
- `GET /api/scenarios` lists saved scenarios.
- `GET /api/scenarios/{id}` loads one saved scenario.
- `/scenario/{id}` renders a saved estimate; unknown IDs return the framework's 404 page.
- `/compare?a={id}&b={id}` compares two stored results.

SQL values are passed as Neon tagged-template parameters. `db/schema.sql` describes the table; the app also ensures compatible columns exist on scenario API requests.

## Calculation assumptions

- Fictional rates live in `lib/config.js`: Small/Medium/Large VM ₹4/₹8/₹16 per hour at 100/200/400 req/s; PaaS ₹6/hour at 150 req/s; SaaS ₹150/user/month; on-premise ₹2,40,000 per server amortised across 36 months plus ₹3,000/server-month.
- A month is 720 hours; target utilization is 70%; minimum instance count is one. VM/PaaS/on-premise provision for the daily peak and run for the full month. IaaS picks the cheapest of the three VM sizes; reserved IaaS costs 60% of that VM compute.
- Storage costs ₹2/GB-month and monthly transfer costs ₹5/GB, including for SaaS. SaaS compute is users × ₹150/month; storage and transfer are separate line items.
- On-premise server count is sized to peak demand at 70% utilization.
- Scaling uses `required[h] = max(1, ceil(traffic[h] / (capacity × 0.7)))`. The first hour starts correctly sized; each later hour uses the prior hour's requested count. Scale-up and scale-down therefore take one hour. Breaches compare traffic against 100% of available hard capacity.
- Scaling costs are compute-only for 24 hours; monthly savings are the daily difference multiplied by 30. Fixed-plan waste is `(fixed capacity-hours - sum(traffic req/s-hours)) / fixed capacity-hours × 100`.
- Service-model rule: OS control means IaaS. Otherwise, SaaS is selected only when ready-made software is selected and custom code is not needed; all other cases use PaaS. Deployment: campus-only data plus public traffic means Hybrid; campus data without public traffic means Private; no campus restriction means Public. Community deployment is only considered when shared-institutions is explicitly selected.
- Break-even uses cash-flow comparison: on-premise upfront purchase (for the required server count) plus monthly maintenance, storage, and transfer versus the best non-on-premise monthly total. It reports no break-even if the lines do not cross within 60 months.
- Mixed-plan costs use reserved baseline capacity for all 720 hours and on-demand hourly excess scaled from the input day by 30.

## Tests and checks

Run the pure calculation tests with:

```powershell
npm test
npm run build
```

Tests cover reference costs, instance sizing, scale delay and spike breaches, cost response shape/validation, recommendation rules, mixed-plan comparison, and break-even data.

## Documentation and demo

- Architecture image and Mermaid source: `docs/architecture.png`, `docs/architecture.mmd`
- Demo walkthrough: `docs/DEMO_SCRIPT.md`
- Viva notes: `docs/VIVA_NOTES.md`

## Deployment / known limitations

The app is not deployed from this workspace and no public repository, Vercel project, or PostgreSQL URL was supplied. To deploy, push to a public GitHub repository, import it into Vercel, and set `DATABASE_URL` and (optionally) `ROLL_NUMBER` in Vercel project settings. Run the live tests for `/health`, `/api/estimate`, scenario persistence, scenario loading, and comparison. Keep the site available for the required evaluation period and do not redeploy after the deadline.

Scenarios are unavailable until a database is configured. Rule-based description fill only recognizes common English keywords and numbers and is not an AI model. The simulator and prices are simplified educational estimates, not production capacity or financial advice.
