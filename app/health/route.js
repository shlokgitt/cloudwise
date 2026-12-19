import { NextResponse } from "next/server";
import { CONFIG } from "@/lib/config";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    rollNumber: process.env.ROLL_NUMBER || CONFIG.rollNumber,
    problem: CONFIG.problem,
    problemNumber: CONFIG.problem,
    commit: process.env.VERCEL_GIT_COMMIT_SHA || "local"
  });
}
