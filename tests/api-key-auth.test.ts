import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  apiKeyFindFirst: vi.fn(),
  userFindFirst: vi.fn(),
  workspaceMemberFindFirst: vi.fn(),
  workspaceFindFirst: vi.fn(),
  dbUpdate: vi.fn(),
  dbUpdateSet: vi.fn(),
  dbUpdateWhere: vi.fn(),
  checkRateLimit: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers()),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: {} },
  getServerSession: (...args: unknown[]) => mocks.getServerSession(...args),
}));

vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: (...args: unknown[]) => mocks.checkRateLimit(...args),
}));

vi.mock("@/lib/db", () => ({
  db: {
    query: {
      apiKey: {
        findFirst: (...args: unknown[]) => mocks.apiKeyFindFirst(...args),
      },
      user: {
        findFirst: (...args: unknown[]) => mocks.userFindFirst(...args),
      },
      workspaceMember: {
        findFirst: (...args: unknown[]) =>
          mocks.workspaceMemberFindFirst(...args),
      },
      workspace: {
        findFirst: (...args: unknown[]) => mocks.workspaceFindFirst(...args),
      },
    },
    update: (...args: unknown[]) => {
      mocks.dbUpdate(...args);
      return {
        set: (...setArgs: unknown[]) => {
          mocks.dbUpdateSet(...setArgs);
          return {
            where: (...whereArgs: unknown[]) =>
              mocks.dbUpdateWhere(...whereArgs),
          };
        },
      };
    },
  },
}));

import {
  markInternalRequest,
  requireApiContext,
  requireApiKeyContext,
  type ApiContext,
} from "@/lib/api-auth";
import { generateApiKey } from "@/lib/api-keys";

function makeRequest({
  token,
  method = "GET",
  workspaceId,
  origin,
}: {
  token?: string;
  method?: string;
  workspaceId?: string;
  origin?: string;
} = {}) {
  const headers = new Headers();
  if (token) headers.set("authorization", `Bearer ${token}`);
  if (workspaceId) headers.set("x-workspace-id", workspaceId);
  if (origin) headers.set("origin", origin);
  return new Request("http://localhost/api/reports", { method, headers });
}

const keyRecord = {
  id: "key-1",
  userId: "user-1",
  name: "Agent key",
  keyPrefix: "thq_abcdefgh",
  rateLimitPerMinute: 120,
  requestCount: 0,
  revokedAt: null,
};

const activeUser = {
  id: "user-1",
  email: "agent@example.com",
  role: "user",
  deletedAt: null,
};

describe("requireApiKeyContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.checkRateLimit.mockReturnValue({
      allowed: true,
      remaining: 119,
      reset: 0,
    });
    mocks.dbUpdateWhere.mockResolvedValue(undefined);
    mocks.apiKeyFindFirst.mockResolvedValue(keyRecord);
    mocks.userFindFirst.mockResolvedValue(activeUser);
    mocks.workspaceMemberFindFirst.mockResolvedValue(null);
    mocks.workspaceFindFirst.mockResolvedValue(null);
  });

  it("rejects missing or malformed Bearer tokens before querying the database", async () => {
    for (const request of [
      makeRequest(),
      makeRequest({ token: "not-a-threddiq-key" }),
      new Request("http://localhost/api/reports", {
        headers: { authorization: "Basic dXNlcjpwYXNz" },
      }),
    ]) {
      const result = await requireApiKeyContext(request);
      expect(result.ok).toBe(false);
      if (result.ok) throw new Error("expected auth failure");
      expect(result.response.status).toBe(401);
      expect(result.response.headers.get("www-authenticate")).toBe(
        'Bearer realm="threddiq"',
      );
      await expect(result.response.json()).resolves.toMatchObject({
        code: "UNAUTHORIZED",
      });
    }

    expect(mocks.apiKeyFindFirst).not.toHaveBeenCalled();
    expect(mocks.userFindFirst).not.toHaveBeenCalled();
  });

  it("rejects unknown or revoked keys without revealing why", async () => {
    const generated = generateApiKey();
    mocks.apiKeyFindFirst.mockResolvedValueOnce(null);

    const result = await requireApiKeyContext(
      makeRequest({ token: generated.plaintext }),
    );

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected auth failure");
    expect(result.response.status).toBe(401);
    expect(mocks.userFindFirst).not.toHaveBeenCalled();
    expect(mocks.checkRateLimit).not.toHaveBeenCalled();
  });

  it("accepts a valid key, enforces its rate limit, and records usage", async () => {
    const generated = generateApiKey();
    mocks.apiKeyFindFirst.mockResolvedValueOnce({
      ...keyRecord,
      rateLimitPerMinute: 45,
    });

    const result = await requireApiKeyContext(
      makeRequest({ token: generated.plaintext }),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected auth success");
    expect(result.context).toMatchObject({
      userId: "user-1",
      userEmail: "agent@example.com",
      workspaceId: null,
      authType: "api_key",
      apiKeyId: "key-1",
    });
    expect(mocks.checkRateLimit).toHaveBeenCalledWith("api_key:key-1", 45);
    expect(mocks.dbUpdateSet).toHaveBeenCalledTimes(1);
    const updateValues = mocks.dbUpdateSet.mock.calls[0][0] as Record<
      string,
      unknown
    >;
    expect(updateValues.lastUsedAt).toBeInstanceOf(Date);
    expect(updateValues.updatedAt).toBeInstanceOf(Date);
    expect(mocks.dbUpdateWhere).toHaveBeenCalledTimes(1);
  });

  it("blocks accounts scheduled for deletion", async () => {
    const generated = generateApiKey();
    mocks.userFindFirst.mockResolvedValueOnce({
      ...activeUser,
      deletedAt: new Date("2026-12-01T00:00:00.000Z"),
    });

    const result = await requireApiKeyContext(
      makeRequest({ token: generated.plaintext }),
    );

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected auth failure");
    expect(result.response.status).toBe(403);
    expect(mocks.checkRateLimit).not.toHaveBeenCalled();
    expect(mocks.dbUpdateSet).not.toHaveBeenCalled();
  });

  it("returns 429 with Retry-After without recording usage", async () => {
    const generated = generateApiKey();
    mocks.checkRateLimit.mockReturnValueOnce({
      allowed: false,
      remaining: 0,
      reset: 42,
    });

    const result = await requireApiKeyContext(
      makeRequest({ token: generated.plaintext }),
    );

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected rate limit failure");
    expect(result.response.status).toBe(429);
    expect(result.response.headers.get("retry-after")).toBe("42");
    await expect(result.response.json()).resolves.toMatchObject({
      code: "TOO_MANY_REQUESTS",
    });
    expect(mocks.dbUpdateSet).not.toHaveBeenCalled();
  });

  it("validates workspace headers and membership", async () => {
    const generated = generateApiKey();
    const workspaceId = "00000000-0000-4000-8000-000000000000";

    const invalidHeader = await requireApiKeyContext(
      makeRequest({ token: generated.plaintext, workspaceId: "not-a-uuid" }),
    );
    expect(invalidHeader.ok).toBe(false);
    if (!invalidHeader.ok) expect(invalidHeader.response.status).toBe(400);

    const denied = await requireApiKeyContext(
      makeRequest({ token: generated.plaintext, workspaceId }),
    );
    expect(denied.ok).toBe(false);
    if (!denied.ok) expect(denied.response.status).toBe(403);

    mocks.workspaceMemberFindFirst.mockResolvedValueOnce({ id: "member-1" });
    const allowed = await requireApiKeyContext(
      makeRequest({ token: generated.plaintext, workspaceId }),
    );
    expect(allowed.ok).toBe(true);
    if (allowed.ok) expect(allowed.context.workspaceId).toBe(workspaceId);
  });
});

describe("requireApiContext API-key boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.checkRateLimit.mockReturnValue({
      allowed: true,
      remaining: 119,
      reset: 0,
    });
    mocks.dbUpdateWhere.mockResolvedValue(undefined);
    mocks.apiKeyFindFirst.mockResolvedValue(keyRecord);
    mocks.userFindFirst.mockResolvedValue(activeUser);
    mocks.workspaceMemberFindFirst.mockResolvedValue(null);
    mocks.workspaceFindFirst.mockResolvedValue(null);
    mocks.getServerSession.mockResolvedValue(null);
  });

  it("keeps session-only routes closed to Bearer keys", async () => {
    const generated = generateApiKey();

    const result = await requireApiContext(
      makeRequest({ token: generated.plaintext, method: "POST" }),
    );

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected session auth failure");
    expect(result.response.status).toBe(401);
    expect(mocks.apiKeyFindFirst).not.toHaveBeenCalled();
    expect(mocks.userFindFirst).not.toHaveBeenCalled();
  });

  it("keeps CSRF origin checks for browser sessions", async () => {
    const result = await requireApiContext(
      makeRequest({ method: "POST", origin: "https://evil.example" }),
    );

    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected CSRF failure");
    expect(result.response.status).toBe(403);
    expect(mocks.getServerSession).not.toHaveBeenCalled();
  });

  it("accepts Bearer keys only where allowApiKey is enabled", async () => {
    const generated = generateApiKey();

    const result = await requireApiContext(
      makeRequest({
        token: generated.plaintext,
        method: "POST",
        origin: "https://evil.example",
      }),
      { allowApiKey: true },
    );

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected API-key auth success");
    expect(result.context.authType).toBe("api_key");
    expect(result.context.apiKeyId).toBe("key-1");
    expect(mocks.getServerSession).not.toHaveBeenCalled();
  });

  it("honors pre-authenticated in-process requests exactly once", async () => {
    const context: ApiContext = {
      correlationId: "corr-internal",
      userId: "user-1",
      userEmail: "agent@example.com",
      workspaceId: null,
      role: "user",
      authType: "api_key",
      apiKeyId: "key-1",
    };
    const internalRequest = markInternalRequest(
      new Request("http://internal.local/api/reports", { method: "GET" }),
      context,
    );

    const result = await requireApiContext(internalRequest);

    expect(result).toEqual({ ok: true, context });
    expect(mocks.getServerSession).not.toHaveBeenCalled();
    expect(mocks.apiKeyFindFirst).not.toHaveBeenCalled();

    const second = await requireApiContext(internalRequest);
    expect(second.ok).toBe(false);
    expect(mocks.getServerSession).toHaveBeenCalledTimes(1);
  });
});
