import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { buildPrometheusMetrics } from "@/lib/metrics-collector";

export const dynamic = "force-dynamic";

function isAuthorized(req: Request): boolean {
  const token = process.env.METRICS_TOKEN?.trim();
  if (!token) return true;

  const authHeader = req.headers.get("authorization") ?? "";
  const provided = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  if (!provided) return false;

  const expectedBuffer = Buffer.from(token);
  const providedBuffer = Buffer.from(provided);
  if (expectedBuffer.length !== providedBuffer.length) return false;
  return timingSafeEqual(expectedBuffer, providedBuffer);
}

/**
 * GET /api/metrics
 * Prometheus text exposition endpoint. Set METRICS_TOKEN to require a
 * bearer token for scraping.
 */
export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return new NextResponse("Unauthorized\n", {
      status: 401,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  const body = await buildPrometheusMetrics();
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
