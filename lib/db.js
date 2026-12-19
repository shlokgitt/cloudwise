import { neon } from "@neondatabase/serverless";

export function getSql() {
  if (!process.env.DATABASE_URL) return null;
  return neon(process.env.DATABASE_URL);
}

export async function ensureTable(sql) {
  await sql`CREATE TABLE IF NOT EXISTS scenarios (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    input JSONB,
    result JSONB,
    payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  // These additions keep existing starter databases usable after upgrading the schema.
  await sql`ALTER TABLE scenarios ADD COLUMN IF NOT EXISTS input JSONB`;
  await sql`ALTER TABLE scenarios ADD COLUMN IF NOT EXISTS result JSONB`;
  await sql`ALTER TABLE scenarios ADD COLUMN IF NOT EXISTS payload JSONB`;
}

export async function getScenario(id) {
  const sql = getSql();
  if (!sql) return null;
  await ensureTable(sql);
  const rows = await sql`SELECT id, name, input, result, payload, created_at FROM scenarios WHERE id = ${id} LIMIT 1`;
  if (!rows.length) return undefined;
  const legacy = rows[0].payload || {};
  return {
    ...rows[0],
    input: rows[0].input ?? legacy.input ?? {},
    result: rows[0].result ?? legacy.result ?? null
  };
}
