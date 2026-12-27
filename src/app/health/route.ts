import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/db";

export async function GET() {
  const rollNo = process.env.ABES_ROLL_NO?.trim() || "YOUR_ROLL_NUMBER";
  const commit =
    process.env.VERCEL_GIT_COMMIT_SHA?.trim() ||
    process.env.GIT_COMMIT_SHA?.trim() ||
    "uncommitted";

  const database = await checkDatabaseHealth();

  return NextResponse.json(
    {
      roll_no: rollNo,
      problem: 2,
      commit,
      status: "ok",
      database,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
