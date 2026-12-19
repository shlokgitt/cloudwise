# CloudWise demo script (2–3 minutes)

1. **Workload form and templates (20 sec):** Open the homepage, select “Food delivery”, point out editable users/storage/transfer and the 24 hourly traffic values. Show the data flags and simulator capacity. Briefly demonstrate the offline description helper, then note that every filled value stays editable.
2. **Recommendation (20 sec):** Generate an estimate. Read the selected service/deployment model and its input-based reasons. Open “How we decide” to explain the IaaS/PaaS/SaaS and Public/Private/Hybrid rules, community cloud condition, and simulated assumptions.
3. **Costs (20 sec):** Show the five monthly choices and the compute/storage/transfer/total split. Point out the chosen VM size, cheapest marker, and “Simulated costs, not real cloud bills.”
4. **Elasticity (25 sec):** Explain that the requested count in hour h is only available in h+1; the first hour starts sized. Show traffic versus hard capacity, required/available instances, savings, fixed-plan waste, and any red SLA-breach hours.
5. **Bonus reports (15 sec):** Point out break-even month and mixed reserved/on-demand cost. Download and open the client-generated PDF report.
6. **Save and compare (25 sec):** Save the estimate (requires configured PostgreSQL), open its shareable `/scenario/{id}` link, then select two saved scenarios on `/compare`. Explain that the numbers come from stored calculated results.
7. **REST API and health (20 sec):** Run the README `curl.exe` example against `POST /api/estimate`. Open `/health` and show status, roll number, problem number, and commit. Note that health does not depend on the database.
8. **Close (10 sec):** State the fixed 720-hour month, 70% utilization target, one-hour instance delay, and that all rates are fictional and simulated.

If no database is configured for the demo, explain that estimate/API/health still work, while saving and comparing require `DATABASE_URL`; do not present persistence as live without testing the configured deployment.
