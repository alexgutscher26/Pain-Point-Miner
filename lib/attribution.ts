export const ATTRIBUTION_COOKIE_NAME = "threddiq_attribution";
export const ATTRIBUTION_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 90;

export const ATTRIBUTION_SOURCE_VALUES = [
  "x",
  "linkedin",
  "reddit",
  "product_hunt",
  "indie_hackers",
  "newsletter",
  "search",
  "friend",
  "ai_assistant",
  "other",
] as const;

export type AttributionSource = (typeof ATTRIBUTION_SOURCE_VALUES)[number];

export const ATTRIBUTION_SOURCE_LABELS: Record<AttributionSource, string> = {
  x: "X / Twitter",
  linkedin: "LinkedIn",
  reddit: "Reddit",
  product_hunt: "Product Hunt",
  indie_hackers: "Indie Hackers",
  newsletter: "Newsletter",
  search: "Google or search",
  friend: "Friend or colleague",
  ai_assistant: "AI assistant (ChatGPT, Claude, etc.)",
  other: "Other",
};

export const ATTRIBUTION_SOURCE_OPTIONS = ATTRIBUTION_SOURCE_VALUES.map(
  (value) => ({
    value,
    label: ATTRIBUTION_SOURCE_LABELS[value],
  }),
);

export type SignupAttribution = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  referrer?: string;
  referrerHost?: string;
  landingPath?: string;
};

export type AttributionUserFields = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  signupReferrer?: string;
  signupLandingPath?: string;
};

export type AttributionUserRecord = {
  attributionSource?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
  signupReferrer?: string | null;
};

const UTM_FIELD_MAP = [
  ["utm_source", "utmSource"],
  ["utm_medium", "utmMedium"],
  ["utm_campaign", "utmCampaign"],
  ["utm_content", "utmContent"],
  ["utm_term", "utmTerm"],
] as const;

function cleanText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : undefined;
}

function normalizeReferrer(
  value: unknown,
  currentOrigin?: string,
): { referrer: string; referrerHost: string } | undefined {
  const cleaned = cleanText(value, 1000);
  if (!cleaned) return undefined;

  try {
    const url = new URL(cleaned);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    if (
      currentOrigin &&
      url.origin.toLowerCase() === currentOrigin.toLowerCase()
    ) {
      return undefined;
    }
    const referrer = `${url.origin}${url.pathname}${url.search}`.slice(0, 500);
    const referrerHost = cleanText(url.hostname.toLowerCase(), 120);
    if (!referrerHost) return undefined;
    return { referrer, referrerHost };
  } catch {
    return undefined;
  }
}

function normalizeLandingPath(value: unknown): string | undefined {
  const cleaned = cleanText(value, 300);
  if (!cleaned || !cleaned.startsWith("/") || cleaned.startsWith("//")) {
    return undefined;
  }
  return cleaned.split(/[?#]/, 1)[0]?.slice(0, 300) || undefined;
}

function hasAttributionSignal(attribution: SignupAttribution): boolean {
  return Boolean(
    attribution.utmSource ||
    attribution.utmMedium ||
    attribution.utmCampaign ||
    attribution.utmContent ||
    attribution.utmTerm ||
    attribution.referrer,
  );
}

/**
 * Build first-touch attribution from a landing URL, path, and referrer.
 * Returns null when the visit has no UTM values and no external referrer.
 */
export function extractAttribution(input: {
  search?: string | null;
  referrer?: string | null;
  landingPath?: string | null;
  currentOrigin?: string | null;
}): SignupAttribution | null {
  const search = input.search ?? "";
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const attribution: SignupAttribution = {};

  for (const [param, field] of UTM_FIELD_MAP) {
    const value = cleanText(params.get(param), 120);
    if (value) attribution[field] = value;
  }

  const normalizedReferrer = normalizeReferrer(
    input.referrer,
    input.currentOrigin ?? undefined,
  );
  if (normalizedReferrer) {
    attribution.referrer = normalizedReferrer.referrer;
    attribution.referrerHost = normalizedReferrer.referrerHost;
  }

  const landingPath = normalizeLandingPath(input.landingPath);
  if (landingPath) attribution.landingPath = landingPath;

  return hasAttributionSignal(attribution) ? attribution : null;
}

/** Sanitize attribution data read from a cookie or other untrusted input. */
export function sanitizeAttribution(raw: unknown): SignupAttribution | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  const attribution: SignupAttribution = {};

  for (const [, field] of UTM_FIELD_MAP) {
    const value = cleanText(record[field], 120);
    if (value) attribution[field] = value;
  }

  const normalizedReferrer = normalizeReferrer(record.referrer);
  if (normalizedReferrer) {
    attribution.referrer = normalizedReferrer.referrer;
    attribution.referrerHost = normalizedReferrer.referrerHost;
  }

  const landingPath = normalizeLandingPath(record.landingPath);
  if (landingPath) attribution.landingPath = landingPath;

  return hasAttributionSignal(attribution) ? attribution : null;
}

export function serializeAttributionCookie(
  attribution: SignupAttribution,
): string {
  return encodeURIComponent(JSON.stringify(attribution));
}

export function buildAttributionCookieString(
  attribution: SignupAttribution,
  options?: { secure?: boolean },
): string {
  const secure = options?.secure ? "; Secure" : "";
  return `${ATTRIBUTION_COOKIE_NAME}=${serializeAttributionCookie(attribution)}; Max-Age=${ATTRIBUTION_COOKIE_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
}

export function parseAttributionCookieHeader(
  cookieHeader: string | null | undefined,
): SignupAttribution | null {
  if (!cookieHeader) return null;

  for (const part of cookieHeader.split(";")) {
    const equalsIndex = part.indexOf("=");
    if (equalsIndex === -1) continue;
    const name = part.slice(0, equalsIndex).trim();
    if (name !== ATTRIBUTION_COOKIE_NAME) continue;

    const rawValue = part.slice(equalsIndex + 1).trim();
    try {
      return sanitizeAttribution(JSON.parse(decodeURIComponent(rawValue)));
    } catch {
      return null;
    }
  }

  return null;
}

/** Read an existing first-touch cookie or capture it in the browser. */
export function captureFirstTouchAttribution(): SignupAttribution | null {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }

  const existing = parseAttributionCookieHeader(document.cookie);
  if (existing) return existing;

  const attribution = extractAttribution({
    search: window.location.search,
    referrer: document.referrer,
    landingPath: window.location.pathname,
    currentOrigin: window.location.origin,
  });
  if (!attribution) return null;

  try {
    document.cookie = buildAttributionCookieString(attribution, {
      secure: window.location.protocol === "https:",
    });
  } catch {
    // Attribution capture must never break page rendering.
  }
  return attribution;
}

export function getClientAttribution(): SignupAttribution | null {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }
  return (
    parseAttributionCookieHeader(document.cookie) ??
    captureFirstTouchAttribution()
  );
}

/** Small primitive properties for funnel events. */
export function attributionEventProperties(
  attribution: SignupAttribution | null,
): Record<string, string> {
  const properties: Record<string, string> = {
    source: attribution?.utmSource ?? attribution?.referrerHost ?? "direct",
  };

  if (attribution?.utmSource) properties.utmSource = attribution.utmSource;
  if (attribution?.utmMedium) properties.utmMedium = attribution.utmMedium;
  if (attribution?.utmCampaign)
    properties.utmCampaign = attribution.utmCampaign;
  if (attribution?.utmContent) properties.utmContent = attribution.utmContent;
  if (attribution?.utmTerm) properties.utmTerm = attribution.utmTerm;
  if (attribution?.referrer) properties.referrer = attribution.referrer;
  if (attribution?.referrerHost)
    properties.referrerHost = attribution.referrerHost;
  if (attribution?.landingPath)
    properties.landingPath = attribution.landingPath;

  return properties;
}

export function attributionToUserFields(
  attribution: SignupAttribution | null | undefined,
): AttributionUserFields {
  if (!attribution) return {};
  const fields: AttributionUserFields = {};
  if (attribution.utmSource) fields.utmSource = attribution.utmSource;
  if (attribution.utmMedium) fields.utmMedium = attribution.utmMedium;
  if (attribution.utmCampaign) fields.utmCampaign = attribution.utmCampaign;
  if (attribution.utmContent) fields.utmContent = attribution.utmContent;
  if (attribution.utmTerm) fields.utmTerm = attribution.utmTerm;
  if (attribution.referrer) fields.signupReferrer = attribution.referrer;
  if (attribution.landingPath)
    fields.signupLandingPath = attribution.landingPath;
  return fields;
}

export function normalizeAttributionSource(
  value: unknown,
): AttributionSource | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return (ATTRIBUTION_SOURCE_VALUES as readonly string[]).includes(normalized)
    ? (normalized as AttributionSource)
    : null;
}

/** Stripe metadata keys for checkout attribution. */
export function attributionCheckoutMetadata(
  userRecord: AttributionUserRecord | null | undefined,
): Record<string, string> {
  const metadata: Record<string, string> = {};
  if (!userRecord) return metadata;

  const fields: Array<[string, string | null | undefined]> = [
    ["attributionSource", userRecord.attributionSource],
    ["utmSource", userRecord.utmSource],
    ["utmMedium", userRecord.utmMedium],
    ["utmCampaign", userRecord.utmCampaign],
    ["utmContent", userRecord.utmContent],
    ["utmTerm", userRecord.utmTerm],
    ["signupReferrer", userRecord.signupReferrer],
  ];

  for (const [key, value] of fields) {
    const cleaned = cleanText(value, 500);
    if (cleaned) metadata[key] = cleaned;
  }
  return metadata;
}
