import { getLandingStats } from "@/lib/landing-stats";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const stats = await getLandingStats();

    return NextResponse.json({
      ...stats,
      // Kept for existing callers that read `count`.
      count: stats.painPoints,
    });
  } catch (error) {
    console.error("Error fetching pain point stats:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
