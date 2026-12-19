import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { buildEstimate, validateEstimateInput } from "@/lib/estimate";
import { ensureTable, getSql } from "@/lib/db";

export async function GET() {
  const sql = getSql();
  if (!sql) return NextResponse.json({ error: "Database is not configured. Add DATABASE_URL." }, { status: 503 });
  try {
    await ensureTable(sql);
    const rows = await sql`SELECT id, name, input, result, created_at FROM scenarios ORDER BY created_at DESC`;
    return NextResponse.json(rows);
  } catch {
    return NextResponse.json({ error: "Could not load scenarios." }, { status: 500 });
  }
}

export async function POST(request) {
  const sql = getSql();
  if (!sql) return NextResponse.json({ error: "Database is not configured. Add DATABASE_URL." }, { status: 503 });
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!body || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json({ error: "A scenario name is required." }, { status: 400 });
  }
  const input = body.input;
  const error = validateEstimateInput(input);
  if (error) return NextResponse.json({ error }, { status: 400 });

  try {
    const result = buildEstimate(input);
    await ensureTable(sql);
    const id = randomUUID();
    const payload = JSON.stringify({ input, result });
    await sql`INSERT INTO scenarios (id, name, input, result, payload)
      VALUES (${id}, ${body.name.trim()}, ${JSON.stringify(input)}::jsonb,
        ${JSON.stringify(result)}::jsonb, ${payload}::jsonb)`;
    return NextResponse.json({ id, url: `/scenario/${id}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save scenario." }, { status: 500 });
  }
}
