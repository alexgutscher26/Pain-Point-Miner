import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, getCorrelationId } from "@/lib/api-error";
import { captureException } from "@/lib/error-tracker";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_384;
const RATE_LIMIT_PER_MINUTE = 30;

const errorReportSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    message: z.string().trim().min(1).max(2000),
    stack: z.string().max(8000).optional(),
    source: z
      .enum([
        "window_error",
        "unhandled_rejection",
        "boundary",
        "client",
        "global_error",
      ])
      .default("client"),
    route: z.string().max(500).optional(),
    digest: z.string().max(200).optional(),
    context: z
      .record(
        z.string().min(1).max(60),
        z.union([
          z.string().max(500),
          z.number().finite(),
          z.boolean(),
          z.null(),
        ]),
      )
      .optional(),
  })
  .strict();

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
      "Error report is too large",
      undefined,
      correlationId,
    );
  }

  const rate = checkRateLimit(
    `error-reports:${getClientKey(req)}`,
    RATE_LIMIT_PER_MINUTE,
  );
  if (!rate.allowed) {
    return apiError(
      429,
      "TOO_MANY_REQUESTS",
      "Too many error reports",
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
      "Error report is too large",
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
      "Error report must be valid JSON",
      undefined,
      correlationId,
    );
  }

  const parsed = errorReportSchema.safeParse(raw);
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Invalid error report payload",
      parsed.error.flatten(),
      correlationId,
    );
  }

  const data = parsed.data;
  const error = new Error(data.message);
  error.name = data.name ?? "ClientError";
  if (data.stack) error.stack = data.stack;

  await captureException(error, {
    source: data.source,
    route: data.route,
    digest: data.digest,
    requestId: correlationId,
    extra: data.context ? { clientContext: data.context } : undefined,
  });

  return new NextResponse(null, {
    status: 204,
    headers: {
      "x-request-id": correlationId,
      "x-correlation-id": correlationId,
      "Cache-Control": "no-store",
    },
  });
}
