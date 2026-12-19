# CloudWise architecture

See `docs/architecture.png` for the deployment diagram and `docs/architecture.mmd` for its Mermaid source.

The browser uses Next.js pages and API routes hosted together on Vercel. `GET /health` and `POST /api/estimate` are stateless and do not touch the database. Scenario endpoints use parameterized SQL to store input and calculated result JSON in Neon PostgreSQL. GitHub source changes deploy through Vercel CI/CD when the owner configures the integration.
