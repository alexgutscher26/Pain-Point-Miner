import { z } from "zod";
import { apiError, apiJson, getCorrelationId } from "@/lib/api-error";
import {
  FREE_TOOL_SLUGS,
  FreeToolInputError,
  runFreeTool,
} from "@/lib/free-tools";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;
const RATE_LIMIT_PER_MINUTE = 30;

const payloadSchema = z.object({
  tool: z.enum(FREE_TOOL_SLUGS),
  query: z.string().trim().min(1).max(500),
});

function getClientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(req: Request) {
  const correlationId = getCorrelationId(req);

  const contentLengthHeader = req.headers.get("content-length");
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : 0;
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return apiError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Query is too large",
      undefined,
      correlationId,
    );
  }

  const rate = checkRateLimit(
    `free-tools:${getClientKey(req)}`,
    RATE_LIMIT_PER_MINUTE,
  );
  if (!rate.allowed) {
    return apiError(
      429,
      "TOO_MANY_REQUESTS",
      "Too many requests. Try again in a minute.",
      { retryAfterSeconds: rate.reset },
      correlationId,
      { "Retry-After": String(rate.reset) },
    );
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return apiError(
      400,
      "INVALID_JSON",
      "Could not read request body",
      undefined,
      correlationId,
    );
  }

  if (new TextEncoder().encode(rawText).length > MAX_BODY_BYTES) {
    return apiError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Query is too large",
      undefined,
      correlationId,
    );
  }

  let raw: unknown;
  try {
    raw = JSON.parse(rawText);
  } catch {
    return apiError(
      400,
      "INVALID_JSON",
      "Request body must be valid JSON",
      undefined,
      correlationId,
    );
  }

  const parsed = payloadSchema.safeParse(raw);
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Choose a free tool and enter a value.",
      parsed.error.flatten(),
      correlationId,
    );
  }

  try {
    const result = await runFreeTool(parsed.data.tool, parsed.data.query);
    return apiJson(result, 200, correlationId);
  } catch (error) {
    if (error instanceof FreeToolInputError) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        error.message,
        undefined,
        correlationId,
      );
    }
    console.error("Free tool API error:", error);
    return apiError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Could not load stored data right now. Try again soon.",
      undefined,
      correlationId,
    );
  }
}
