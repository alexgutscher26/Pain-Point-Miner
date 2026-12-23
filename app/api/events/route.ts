import { apiError, apiJson, getCorrelationId } from "@/lib/api-error";
import { parseFunnelEventPayload, trackServerFunnelEvent } from "@/lib/funnel";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;
const RATE_LIMIT_PER_MINUTE = 60;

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
      "Event payload is too large",
      undefined,
      correlationId,
    );
  }

  const rate = checkRateLimit(
    `funnel-events:${getClientKey(req)}`,
    RATE_LIMIT_PER_MINUTE,
  );
  if (!rate.allowed) {
    return apiError(
      429,
      "TOO_MANY_REQUESTS",
      "Too many analytics events",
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
      "Event payload is too large",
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
      "Event body must be valid JSON",
      undefined,
      correlationId,
    );
  }

  const parsed = parseFunnelEventPayload(raw);
  if (!parsed.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      parsed.error,
      undefined,
      correlationId,
    );
  }

  trackServerFunnelEvent(parsed.data.name, parsed.data.properties, {
    path: parsed.data.path,
    source: "client_beacon",
  });

  return apiJson({ accepted: true }, 202, correlationId);
}
