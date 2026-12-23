import { timingSafeEqual } from "node:crypto";
import { apiError, apiJson, getCorrelationId } from "@/lib/api-error";
import { runErrorRateAlertCheck } from "@/lib/ops-alerts";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

function isAuthorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;

  const authHeader = req.headers.get("authorization") ?? "";
  const bearer = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const direct = req.headers.get("x-cron-secret")?.trim() ?? "";
  const provided = bearer || direct;
  if (!provided) return false;

  const expectedBuffer = Buffer.from(secret);
  const providedBuffer = Buffer.from(provided);
  if (expectedBuffer.length !== providedBuffer.length) return false;
  return timingSafeEqual(expectedBuffer, providedBuffer);
}

async function handle(req: Request) {
  const correlationId = getCorrelationId(req);

  if (!isAuthorized(req)) {
    return apiError(
      401,
      "UNAUTHORIZED",
      "Unauthorized cron trigger",
      undefined,
      correlationId,
    );
  }

  try {
    const result = await runErrorRateAlertCheck();
    return apiJson({ ok: true, ...result }, 200, correlationId);
  } catch (error) {
    logger.error(
      {
        event: "ops.alert.cron_failed",
        correlationId,
        error: error instanceof Error ? error.message : String(error),
      },
      "Error rate alert check failed",
    );
    return apiError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Error rate alert check failed",
      undefined,
      correlationId,
    );
  }
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
