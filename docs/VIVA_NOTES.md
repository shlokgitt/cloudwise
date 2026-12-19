# CloudWise viva notes

## Cloud models in plain language

- **IaaS (Infrastructure as a Service):** rent virtual machines and configure the operating system and installed software. Choose this when OS-level control is required.
- **PaaS (Platform as a Service):** deploy custom application code to a managed platform. The provider handles the operating system and platform runtime.
- **SaaS (Software as a Service):** use a finished application instead of deploying code. This simulation selects it only when ready-made software is available and custom code is not needed.
- **Public cloud:** provider-hosted shared infrastructure, used here when data is not restricted to campus.
- **Private cloud:** infrastructure dedicated to one organization; the app recommends it for campus data without public traffic.
- **Hybrid cloud:** connected campus/private and public resources; recommended for campus data plus public-facing traffic.
- **Community cloud:** shared between institutions with common needs. It is considered only when the explicit shared-institutions input is selected.

## Core cloud concepts

- **Elasticity** changes resource count up or down as demand changes. **Scalability** is the broader ability to handle increased workload, by scaling vertically or horizontally.
- **Pay-as-you-go** charges for the resources consumed. CloudWise contrasts simplified fictional prices; it does not connect to a real provider.
- **Serverless** means the platform runs a function on demand and manages its servers. Next.js API routes can run as serverless functions on Vercel.
- A **stateless API** does not rely on process memory to remember a previous request. Estimate requests calculate from the current input; scenarios persist in PostgreSQL.
- **Environment variables** keep deployment-specific configuration such as database credentials out of source code. `.env.example` contains placeholders, not actual secrets.

## Calculation walkthrough (`lib/`)

- `config.js` is the single source for fictional rates, capacities, timing assumptions, and the 24-hour default curve/template data.
- `costCalculator.js` exports `getInstanceCount(peak, capacity)`, which rounds peak divided by capacity at 70% utilization up to an integer, with at least one instance. `calculateCosts(workload)` evaluates three VM sizes, picks the cheapest compute choice, and returns five cost breakdowns plus the cheapest flag.
- `recommendations.js` exports `recommend(workload)`. It applies explicit service and deployment rules and returns a readable reason for every decision, including why community cloud was or was not selected.
- `scalingSimulator.js` exports `simulateScaling(traffic, capacity, price)`. It calculates required instances, shifts later-hour availability by one hour, checks the 100%-capacity breach limit, and returns fixed/elastic instance-hours, daily costs, savings, and waste.
- `estimate.js` validates REST input, fills a default traffic curve when omitted, runs the pure calculation functions, and shapes the REST totals/breakdown. It contains no database state.
- `mixedPlan.js` checks each reserved baseline from zero through peak required instances, combining reserved monthly capacity with on-demand excess over the sample-day curve.
- `breakEven.js` creates monthly cumulative cost points for the best cloud option and the on-premise upfront purchase model and locates the first month at which on-premise is no more expensive.
- `db.js` is database access only: it creates/updates the scenario table shape and loads rows using parameterized Neon SQL. Database work stays out of the pure calculators.
- `calculations.js` preserves compatibility exports for the original starter file.

## Saved scenario flow

The browser sends the workload input to `POST /api/scenarios`. The route validates it, recalculates the result on the server, and stores both JSON values and a name in PostgreSQL. The returned id forms `/scenario/{id}`. The compare page reads two stored results; it does not recalculate or hard-code the displayed comparisons.

## Important limitations to explain honestly

Rates and traffic patterns are fictional. Provisioning is peak-sized for the monthly cost comparison, while the separate elasticity simulator models one hour of scale delay. Cost does not include taxes, discounts beyond reserved, provider networking details, storage tiers, maintenance staffing, or a full SLA model. SaaS is charged separately for storage and transfer. Scenario save/list/compare require PostgreSQL; `/health` and `/api/estimate` do not.
