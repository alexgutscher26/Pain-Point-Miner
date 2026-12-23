import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  API_KEY_DISPLAY_PREFIX_LENGTH,
  API_KEY_PREFIX,
  extractBearerToken,
  generateApiKey,
  hashApiKey,
  isApiKeyFormat,
  toPublicApiKey,
} from "@/lib/api-keys";

describe("API keys", () => {
  it("generates a thq_ key with a hash matching SHA-256", () => {
    const generated = generateApiKey();

    expect(generated.plaintext.startsWith(API_KEY_PREFIX)).toBe(true);
    expect(generated.keyPrefix).toBe(
      generated.plaintext.slice(0, API_KEY_DISPLAY_PREFIX_LENGTH),
    );
    expect(generated.keyPrefix.startsWith(API_KEY_PREFIX)).toBe(true);
    expect(generated.keyHash).toBe(
      createHash("sha256").update(generated.plaintext).digest("hex"),
    );
    expect(generated.keyHash).toHaveLength(64);
    expect(isApiKeyFormat(generated.plaintext)).toBe(true);
  });

  it("generates unique secrets on each call", () => {
    const first = generateApiKey();
    const second = generateApiKey();

    expect(first.plaintext).not.toBe(second.plaintext);
    expect(first.keyHash).not.toBe(second.keyHash);
  });

  it("hashes deterministically", () => {
    expect(hashApiKey("thq_example-secret")).toBe(
      hashApiKey("thq_example-secret"),
    );
    expect(hashApiKey("thq_example-secret")).not.toBe(
      hashApiKey("thq_example-secreu"),
    );
  });

  it("rejects malformed key formats", () => {
    expect(isApiKeyFormat("")).toBe(false);
    // Build the fake key from parts so secret scanners do not flag this test.
    const stripeKeySample = ["sk", "live", "sample"].join("_");
    expect(isApiKeyFormat(stripeKeySample)).toBe(false);
    expect(isApiKeyFormat("thq_short")).toBe(false);
    expect(isApiKeyFormat("thq_has spaces in the secret value")).toBe(false);
  });

  it("extracts Bearer tokens case-insensitively", () => {
    expect(
      extractBearerToken(
        new Request("http://localhost/api/mcp", {
          headers: { Authorization: "Bearer thq_abc123" },
        }),
      ),
    ).toBe("thq_abc123");
    expect(
      extractBearerToken(
        new Request("http://localhost/api/mcp", {
          headers: { authorization: "bearer   thq_def456  " },
        }),
      ),
    ).toBe("thq_def456");
    expect(
      extractBearerToken(
        new Request("http://localhost/api/mcp", {
          headers: { authorization: "Basic dXNlcjpwYXNz" },
        }),
      ),
    ).toBeNull();
    expect(
      extractBearerToken(new Request("http://localhost/api/mcp")),
    ).toBeNull();
  });

  it("returns only public key fields", () => {
    const record = {
      id: "key-1",
      name: "Claude Desktop",
      keyPrefix: "thq_abcdefgh",
      keyHash: "hash-must-not-leak",
      userId: "user-1",
      rateLimitPerMinute: 120,
      requestCount: 7,
      lastUsedAt: new Date("2026-12-23T10:00:00.000Z"),
      revokedAt: null,
      createdAt: new Date("2026-12-20T09:00:00.000Z"),
      updatedAt: new Date("2026-12-23T10:00:00.000Z"),
    };

    const publicKey = toPublicApiKey(record);

    expect(publicKey).toEqual({
      id: "key-1",
      name: "Claude Desktop",
      keyPrefix: "thq_abcdefgh",
      rateLimitPerMinute: 120,
      requestCount: 7,
      lastUsedAt: "2026-12-23T10:00:00.000Z",
      createdAt: "2026-12-20T09:00:00.000Z",
    });
    expect(Object.keys(publicKey)).not.toContain("keyHash");
    expect(JSON.stringify(publicKey)).not.toContain("hash-must-not-leak");
  });

  it("serializes missing last-used timestamps as null", () => {
    const publicKey = toPublicApiKey({
      id: "key-2",
      name: "Script",
      keyPrefix: "thq_zzzzzzzz",
      rateLimitPerMinute: 120,
      requestCount: 0,
      lastUsedAt: null,
      createdAt: "2026-12-20T09:00:00.000Z",
    });

    expect(publicKey.lastUsedAt).toBeNull();
    expect(publicKey.createdAt).toBe("2026-12-20T09:00:00.000Z");
  });
});
