/**
 * Client-safe funnel analytics.
 *
 * Browser events go to Vercel Web Analytics via `track()` and to the
 * same-origin `/api/events` beacon so the server writes a structured pino
 * record for funnel analysis. Every call is best-effort and never throws.
 */

export const FUNNEL_EVENTS = [
  "landing_view",
  "pricing_view",
  "cta_clicked",
  "signup_started",
  "signup_completed",
  "scan_started",
  "scan_completed",
  "report_opened",
  "spec_copied",
  "spec_downloaded",
  "upgrade_clicked",
  "checkout_started",
  "checkout_completed",
] as const;

export type FunnelEventName = (typeof FUNNEL_EVENTS)[number];

export type FunnelPropertyValue = string | number | boolean | null | undefined;

export type FunnelProperties = Record<string, FunnelPropertyValue>;

export type SanitizedFunnelProperties = Record<
  string,
  string | number | boolean | null
>;

const MAX_PROPERTY_COUNT = 20;
const MAX_PROPERTY_KEY_LENGTH = 40;
const MAX_STRING_LENGTH = 200;
const PROPERTY_KEY_PATTERN = /^[a-zA-Z][a-zA-Z0-9_]*$/;

/**
 * Keep only small primitive properties that Vercel Analytics and log storage
 * accept. Drops nested objects, arrays, undefined values, NaN and Infinity.
 */
export function sanitizeFunnelProperties(
  properties: FunnelProperties | undefined,
): SanitizedFunnelProperties {
  const safe: SanitizedFunnelProperties = {};
  if (!properties) return safe;

  let count = 0;
  for (const [rawKey, rawValue] of Object.entries(properties)) {
    if (count >= MAX_PROPERTY_COUNT) break;
    const key = rawKey.trim();
    if (
      !key ||
      key.length > MAX_PROPERTY_KEY_LENGTH ||
      !PROPERTY_KEY_PATTERN.test(key)
    ) {
      continue;
    }

    if (typeof rawValue === "string") {
      safe[key] = rawValue.slice(0, MAX_STRING_LENGTH);
    } else if (typeof rawValue === "number") {
      if (Number.isFinite(rawValue)) safe[key] = rawValue;
    } else if (typeof rawValue === "boolean" || rawValue === null) {
      safe[key] = rawValue;
    } else {
      continue;
    }
    count += 1;
  }

  return safe;
}

function sendBeacon(
  name: FunnelEventName,
  properties: SanitizedFunnelProperties,
): void {
  if (typeof window === "undefined") return;

  try {
    const payload = JSON.stringify({
      name,
      properties,
      path: window.location.pathname.slice(0, 500),
      timestamp: Date.now(),
    });
    const blob = new Blob([payload], { type: "application/json" });

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function" &&
      navigator.sendBeacon("/api/events", blob)
    ) {
      return;
    }

    void fetch("/api/events", {
      method: "POST",
      body: payload,
      headers: { "content-type": "application/json" },
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never break the user flow.
  }
}

/**
 * Track a funnel event in the browser. Safe during SSR and in environments
 * without window, navigator or analytics support.
 */
export function trackFunnelEvent(
  name: FunnelEventName,
  properties?: FunnelProperties,
): void {
  if (typeof window === "undefined") return;

  const safeProperties = sanitizeFunnelProperties(properties);

  try {
    void import("@vercel/analytics")
      .then(({ track }) => {
        try {
          track(name, safeProperties);
        } catch {
          // Ignore analytics script failures.
        }
      })
      .catch(() => {});
  } catch {
    // Ignore dynamic import failures.
  }

  sendBeacon(name, safeProperties);
}
