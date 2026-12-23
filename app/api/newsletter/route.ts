import { z } from "zod";
import { apiError, apiJson, getCorrelationId } from "@/lib/api-error";
import { subscribeToLoopsNewsletter } from "@/lib/loops/service";
import { NEWSLETTER_SOURCES } from "@/lib/newsletter";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;
const RATE_LIMIT_PER_MINUTE = 5;

const payloadSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email address is too long."),
  source: z.enum(NEWSLETTER_SOURCES),
  website: z.string().max(200).optional(),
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
      "Request is too large.",
      undefined,
      correlationId,
    );
  }

  const rate = checkRateLimit(
    `newsletter:${getClientKey(req)}`,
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
      "Could not read request body.",
      undefined,
      correlationId,
    );
  }

  if (new TextEncoder().encode(rawText).length > MAX_BODY_BYTES) {
    return apiError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Request is too large.",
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
      "Request body must be valid JSON.",
      undefined,
      correlationId,
    );
  }

  const parsed = payloadSchema.safeParse(raw);
  if (!parsed.success) {
    const emailIssue = parsed.error.issues.find(
      (issue) => issue.path[0] === "email",
    );
    return apiError(
      400,
      "VALIDATION_ERROR",
      emailIssue?.message ?? "Invalid newsletter signup.",
      parsed.error.flatten(),
      correlationId,
    );
  }

  if (parsed.data.website) {
    return apiJson({ success: true }, 200, correlationId);
  }

  const email = parsed.data.email.toLowerCase();
  const subscribed = await subscribeToLoopsNewsletter(
    email,
    parsed.data.source,
  );
  if (!subscribed) {
    return apiJson(
      {
        code: "NEWSLETTER_UNAVAILABLE",
        message:
          "Newsletter signup is temporarily unavailable. Try again later.",
      },
      503,
      correlationId,
    );
  }

  return apiJson(
    {
      success: true,
      message:
        "You're on the list. Watch your inbox for the next weekly digest.",
    },
    200,
    correlationId,
  );
}
