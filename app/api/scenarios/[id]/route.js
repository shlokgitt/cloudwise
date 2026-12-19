import { NextResponse } from "next/server";
import { getScenario, getSql } from "@/lib/db";

export async function GET(_request, { params }) {
  if (!getSql()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const { id } = await params;
    const scenario = await getScenario(id);
    if (!scenario) return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    return NextResponse.json(scenario);
  } catch {
    return NextResponse.json({ error: "Could not load scenario." }, { status: 500 });
  }
}
