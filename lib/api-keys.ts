import { createHash, randomBytes } from "node:crypto";

export const API_KEY_PREFIX = "thq_";
export const API_KEY_SECRET_BYTES = 24;
export const API_KEY_DISPLAY_PREFIX_LENGTH = 12;
export const API_KEY_RATE_LIMIT_PER_MINUTE = 120;
export const MAX_ACTIVE_API_KEYS = 10;
export const MAX_API_KEY_NAME_LENGTH = 80;

const API_KEY_PATTERN = /^thq_[A-Za-z0-9_-]{24,}$/;

export function hashApiKey(plaintext: string): string {
  return createHash("sha256").update(plaintext, "utf8").digest("hex");
}

export function generateApiKey(): {
  plaintext: string;
  keyPrefix: string;
  keyHash: string;
} {
  const plaintext = `${API_KEY_PREFIX}${randomBytes(API_KEY_SECRET_BYTES).toString("base64url")}`;
  return {
    plaintext,
    keyPrefix: plaintext.slice(0, API_KEY_DISPLAY_PREFIX_LENGTH),
    keyHash: hashApiKey(plaintext),
  };
}

export function isApiKeyFormat(value: string): boolean {
  return API_KEY_PATTERN.test(value);
}

/**
 * Reads a Bearer token from the request Authorization header.
 * Returns null when the header is missing or is not a Bearer scheme.
 */
export function extractBearerToken(req: Request): string | null {
  const header = req.headers.get("authorization");
  if (!header) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  return match?.[1] ?? null;
}

export type PublicApiKey = {
  id: string;
  name: string;
  keyPrefix: string;
  rateLimitPerMinute: number;
  requestCount: number;
  lastUsedAt: string | null;
  createdAt: string;
};

export function toPublicApiKey(record: {
  id: string;
  name: string;
  keyPrefix: string;
  rateLimitPerMinute: number;
  requestCount: number;
  lastUsedAt: Date | string | null;
  createdAt: Date | string;
}): PublicApiKey {
  const serializeDate = (value: Date | string) =>
    value instanceof Date ? value.toISOString() : value;
  return {
    id: record.id,
    name: record.name,
    keyPrefix: record.keyPrefix,
    rateLimitPerMinute: record.rateLimitPerMinute,
    requestCount: record.requestCount,
    lastUsedAt: record.lastUsedAt ? serializeDate(record.lastUsedAt) : null,
    createdAt: serializeDate(record.createdAt),
  };
}
