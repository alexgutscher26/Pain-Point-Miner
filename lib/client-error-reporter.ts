/**
 * Client-safe error reporter. Sends compact error reports to `/api/errors`
 * with local dedupe/rate limiting. No server-only imports so it is safe in
 * client components and during SSR.
 */

export type ClientErrorDetails = {
  source?:
    | "window_error"
    | "unhandled_rejection"
    | "boundary"
    | "client"
    | "global_error";
  route?: string;
  digest?: string;
  context?: Record<string, string | number | boolean | null>;
};

const DEDUPE_WINDOW_MS = 10_000;
const MIN_INTERVAL_MS = 250;
const MAX_TRACKED_SIGNATURES = 25;

const lastSeen = new Map<string, number>();
let lastSentAt = 0;

function normalizeClientError(error: unknown): {
  name: string;
  message: string;
  stack?: string;
} {
  if (error instanceof Error) {
    return {
      name: (error.name || "Error").slice(0, 120),
      message: (error.message || "Unknown error").slice(0, 2000),
      ...(error.stack ? { stack: error.stack.slice(0, 8000) } : {}),
    };
  }
  if (typeof error === "string") {
    return { name: "Error", message: error.slice(0, 2000) || "Unknown error" };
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
      name: name.slice(0, 120),
      message: message.slice(0, 2000),
      ...(stack ? { stack: stack.slice(0, 8000) } : {}),
    };
  }
  return { name: "Error", message: "Unknown error" };
}

function prune(now: number): void {
  for (const [signature, timestamp] of lastSeen) {
    if (now - timestamp > DEDUPE_WINDOW_MS) lastSeen.delete(signature);
  }
  while (lastSeen.size > MAX_TRACKED_SIGNATURES) {
    const oldest = lastSeen.keys().next().value;
    if (oldest === undefined) break;
    lastSeen.delete(oldest);
  }
}

/** Report a browser error to the server tracker. Never throws. */
export function reportClientError(
  error: unknown,
  details: ClientErrorDetails = {},
): void {
  if (typeof window === "undefined") return;

  try {
    const normalized = normalizeClientError(error);
    const source = details.source ?? "client";
    const signature = `${source}:${normalized.name}:${normalized.message}`;
    const now = Date.now();

    const previous = lastSeen.get(signature);
    if (previous && now - previous < DEDUPE_WINDOW_MS) return;
    if (now - lastSentAt < MIN_INTERVAL_MS) return;

    lastSentAt = now;
    lastSeen.set(signature, now);
    prune(now);

    const payload = JSON.stringify({
      ...normalized,
      source,
      route: (details.route ?? window.location.pathname).slice(0, 500),
      ...(details.digest ? { digest: details.digest.slice(0, 200) } : {}),
      ...(details.context ? { context: details.context } : {}),
    });

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/errors", blob)) return;
    }

    void fetch("/api/errors", {
      method: "POST",
      body: payload,
      headers: { "content-type": "application/json" },
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Error reporting must never break the app.
  }
}
