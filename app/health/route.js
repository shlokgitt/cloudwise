import { NextResponse } from "next/server";
import { CONFIG } from "@/lib/config";

export async function GET() {
  const rollNumber = process.env.ROLL_NUMBER || CONFIG.rollNumber;
  return NextResponse.json({
    status: "ok",
    roll_no: rollNumber,
    rollNumber,
    problem: CONFIG.problem,
    problemNumber: CONFIG.problem,
    commit: process.env.VERCEL_GIT_COMMIT_SHA || "local"
  });
}
