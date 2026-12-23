import { logger } from "@/lib/logger";
import { getActiveRequestId } from "@/lib/request-context";
import { incrementCounter } from "@/lib/metrics";

export type ErrorCaptureSource =
  | "server"
  | "client"
  | "api"
  | "boundary"
  | "request"
  | "webhook"
  | "window_error"
  | "unhandled_rejection"
  | "global_error";

export type ErrorCaptureContext = {
  source?: ErrorCaptureSource;
  route?: string;
  method?: string;
  userId?: string;
  requestId?: string;
  digest?: string;
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
};

type NormalizedError = {
  name: string;
  message: string;
  stack?: string;
};

const MAX_MESSAGE_LENGTH = 2000;
const MAX_STACK_LENGTH = 8000;
const TRACKER_TIMEOUT_MS = 3000;

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

export function normalizeError(error: unknown): NormalizedError {
  if (error instanceof Error) {
    return {
      name: truncate(error.name || "Error", 120),
      message: truncate(error.message || "Unknown error", MAX_MESSAGE_LENGTH),
      ...(error.stack
        ? { stack: truncate(error.stack, MAX_STACK_LENGTH) }
        : {}),
    };
  }

  if (typeof error === "object" && error !== null) {
    const record = error as Record<string, unknown>;
    const name =
      typeof record.name === "string" && record.name ? record.name : "Error";
    const message =
      typeof record.message === "string" && record.message
        ? record.message
        : "Unknown error";
    const stack = typeof record.stack === "string" ? record.stack : undefined;
    return {
      name: truncate(name, 120),
      message: truncate(message, MAX_MESSAGE_LENGTH),
      ...(stack ? { stack: truncate(stack, MAX_STACK_LENGTH) } : {}),
    };
  }

  return {
    name: "Error",
    message: truncate(
      typeof error === "string" && error ? error : "Unknown error",
      MAX_MESSAGE_LENGTH,
    ),
  };
}

export function parseSentryDsn(
  dsn: string | undefined,
): { url: string; publicKey: string } | null {
  if (!dsn) return null;
  try {
    const parsed = new URL(dsn);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:")
      return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    const projectId = parts.pop();
    if (!projectId || !parsed.username) return null;
    const prefix = parts.length > 0 ? `/${parts.join("/")}` : "";
    return {
      url: `${parsed.protocol}//${parsed.host}${prefix}/api/${projectId}/envelope/`,
      publicKey: decodeURIComponent(parsed.username),
    };
  } catch {
    return null;
  }
}

export function buildSentryEvent(
  error: NormalizedError & { digest?: string },
  context: ErrorCaptureContext,
): Record<string, unknown> {
  const tags: Record<string, string> = {
    ...(context.source ? { source: context.source } : {}),
    ...(context.tags ?? {}),
  };
  const extra: Record<string, unknown> = {
    ...(context.extra ?? {}),
    ...(error.digest ? { digest: error.digest } : {}),
    ...(context.digest ? { digest: context.digest } : {}),
  };

  return {
    platform: "javascript",
    level: "error",
    timestamp: Math.floor(Date.now() / 1000),
    environment:
      process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "development",
    release: process.env.VERCEL_GIT_COMMIT_SHA,
    logger: "threddiq-error-tracker",
    exception: {
      values: [
        {
          type: error.name,
          value: error.message,
          ...(error.stack
            ? {
                stacktrace: {
                  frames: [
                    {
                      function: "captured",
                      filename: context.route ?? "server",
                      context_line: error.stack,
                    },
                  ],
                },
              }
            : {}),
        },
      ],
    },
    tags,
    extra,
    ...(context.userId ? { user: { id: context.userId } } : {}),
    ...(context.requestId
      ? { tags: { ...tags, request_id: context.requestId } }
      : {}),
    request: {
      ...(context.route ? { url: context.route } : {}),
      ...(context.method ? { method: context.method } : {}),
    },
  };
}

export function buildSentryEnvelope(event: Record<string, unknown>): {
  eventId: string;
  body: string;
} {
  const eventId = crypto.randomUUID().replace(/-/g, "");
  const body = [
    JSON.stringify({
      event_id: eventId,
      sent_at: new Date().toISOString(),
    }),
    JSON.stringify({ type: "event" }),
    JSON.stringify({ ...event, event_id: eventId }),
  ].join("\n");
  return { eventId, body };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
): Promise<Response | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TRACKER_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function sendToSentry(
  error: NormalizedError & { digest?: string },
  context: ErrorCaptureContext,
): Promise<void> {
  const dsn = parseSentryDsn(process.env.SENTRY_DSN);
  if (!dsn) return;

  try {
    const event = buildSentryEvent(error, context);
    const envelope = buildSentryEnvelope(event);
    const response = await fetchWithTimeout(dsn.url, {
      method: "POST",
      headers: {
        "content-type": "application/x-sentry-envelope",
        "x-sentry-auth": `Sentry sentry_version=7, sentry_key=${dsn.publicKey}, sentry_client=threddiq-error-tracker/1.0`,
      },
      body: envelope.body,
    });
    if (response && !response.ok) {
      logger.warn(
        { event: "error_tracker.sentry_failed", status: response.status },
        "Sentry envelope request failed",
      );
    }
  } catch {
    // Error tracking must never throw.
  }
}

async function sendToWebhook(
  error: NormalizedError,
  context: ErrorCaptureContext,
): Promise<void> {
  const webhookUrl = process.env.ERROR_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    const parsed = new URL(webhookUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return;

    const location = [context.source ?? "server", context.method, context.route]
      .filter(Boolean)
      .join(" ");
    const text = truncate(
      `[Threddiq] ${location || "error"}: ${error.name}: ${error.message}`,
      1500,
    );

    await fetchWithTimeout(parsed.toString(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, content: text }),
    });
  } catch {
    // Error tracking must never throw.
  }
}

/**
 * Report an exception to structured logs and any configured external tracker
 * (Sentry via `SENTRY_DSN`, Slack/Discord-compatible webhook via
 * `ERROR_WEBHOOK_URL`). Never throws and never blocks longer than 3 seconds.
 */
export async function captureException(
  error: unknown,
  context: ErrorCaptureContext = {},
): Promise<void> {
  const normalized = normalizeError(error);
  const digest = context.digest;
  const requestId = context.requestId ?? getActiveRequestId();
  const resolvedContext: ErrorCaptureContext = requestId
    ? { ...context, requestId }
    : context;

  try {
    incrementCounter("pain_point_miner_errors_total", {
      scope: resolvedContext.source ?? "server",
    });
  } catch {
    // Metrics must never break error reporting.
  }

  try {
    logger.error(
      {
        event: "error.captured",
        requestId,
        error: { ...normalized, ...(digest ? { digest } : {}) },
        context: resolvedContext,
      },
      normalized.message,
    );
  } catch {
    // Logging must never break error reporting.
  }

  await Promise.allSettled([
    sendToSentry(
      { ...normalized, ...(digest ? { digest } : {}) },
      resolvedContext,
    ),
    sendToWebhook(normalized, resolvedContext),
  ]);
}

export async function captureMessage(
  message: string,
  context: ErrorCaptureContext = {},
): Promise<void> {
  await captureException(new Error(message), context);
}
