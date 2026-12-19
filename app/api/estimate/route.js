import { NextResponse } from "next/server";
import { apiEstimateShape, buildEstimate, validateEstimateInput } from "@/lib/estimate";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const error = validateEstimateInput(body);
  if (error) return NextResponse.json({ error }, { status: 400 });
  try {
    return NextResponse.json(apiEstimateShape(buildEstimate(body)));
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
