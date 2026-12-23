/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRequireApiContext = vi.fn();
const mockResolvePlanContext = vi.fn();
const mockRevalidateTag = vi.fn();
const mockUserFindFirst = vi.fn();
const mockPrefsFindFirst = vi.fn();
const mockSet = vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) }));
const mockTxUpdate = vi.fn(() => ({ set: mockSet }));
const mockTxInsertValues = vi.fn().mockResolvedValue(undefined);
const mockTxInsert = vi.fn(() => ({ values: mockTxInsertValues }));
const mockTransaction = vi.fn(async (callback: (tx: any) => Promise<void>) =>
  callback({ update: mockTxUpdate, insert: mockTxInsert }),
);

vi.mock("next/cache", () => ({
  revalidateTag: (...args: any[]) => mockRevalidateTag(...args),
}));

vi.mock("@/lib/api-auth", () => ({
  requireApiContext: (...args: any[]) => mockRequireApiContext(...args),
}));

vi.mock("@/lib/plan-resolver", () => ({
  resolvePlanContext: (...args: any[]) => mockResolvePlanContext(...args),
}));

vi.mock("@/lib/re-score-job", () => ({
  reScoreUserOpportunities: vi.fn().mockResolvedValue({ updated: 0 }),
}));

vi.mock("@/lib/db", () => ({
  db: {
    query: {
      user: {
        findFirst: (...args: any[]) => mockUserFindFirst(...args),
      },
      userPreferences: {
        findFirst: (...args: any[]) => mockPrefsFindFirst(...args),
      },
    },
    transaction: (callback: (tx: any) => Promise<void>) =>
      mockTransaction(callback),
  },
}));

import { GET, PATCH } from "@/app/api/settings/route";

const BASE_PAYLOAD = {
  fullName: "Test User",
  email: "test@example.com",
  company: "",
  role: "",
  weeklyDigest: true,
  scanCompletionAlerts: true,
  billingNotifications: false,
  defaultSubredditCount: 5,
  minimumOpportunityScore: 70,
  defaultLocale: "United States",
  scoringWeights: { w1: 0.25, w2: 0.25, w3: 0.25, w4: 0.25 },
};

function patchRequest(customApiKey: string) {
  return new Request("http://localhost/api/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...BASE_PAYLOAD, customApiKey }),
  });
}

describe("BYOK paywall", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireApiContext.mockResolvedValue({
      ok: true,
      context: {
        correlationId: "cid-1",
        userId: "user-1",
        userEmail: "test@example.com",
        workspaceId: null,
        role: "user",
      },
    });
    mockUserFindFirst.mockResolvedValue({
      name: "Test User",
      email: "test@example.com",
    });
    mockPrefsFindFirst.mockResolvedValue({
      id: "pref-1",
      emailNotifications: true,
      dashboardLayout: null,
      scoringWeights: null,
      customApiKey: "sk-or-v1-stored-key",
    });
  });

  it("hides a stored API key from free starter users on GET", async () => {
    mockResolvePlanContext.mockResolvedValue({ plan: "starter" });

    const res = await GET(new Request("http://localhost/api/settings"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.customApiKey).toBe("");
  });

  it("returns the stored API key to paid users on GET", async () => {
    mockResolvePlanContext.mockResolvedValue({ plan: "founder" });

    const res = await GET(new Request("http://localhost/api/settings"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.customApiKey).toBe("sk-or-v1-stored-key");
  });

  it("rejects saving an API key on the free starter plan", async () => {
    mockResolvePlanContext.mockResolvedValue({ plan: "starter" });

    const res = await PATCH(patchRequest("sk-or-v1-new-key"));
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.code).toBe("PLAN_UPGRADE_REQUIRED");
    expect(body.details).toEqual({ plan: "starter", hasByok: false });
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("lets a free user save other settings and clears a dormant saved key", async () => {
    mockResolvePlanContext.mockResolvedValue({ plan: "starter" });
    mockPrefsFindFirst.mockResolvedValueOnce({
      id: "pref-1",
      dashboardLayout: null,
      customApiKey: "sk-or-v1-stored-key",
    });

    const res = await PATCH(patchRequest(""));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.customApiKey).toBe("");
    expect(mockSet).toHaveBeenCalledWith(
      expect.objectContaining({ customApiKey: null }),
    );
  });

  it("allows saving an API key on a paid plan", async () => {
    mockResolvePlanContext.mockResolvedValue({ plan: "founder" });
    mockPrefsFindFirst.mockResolvedValueOnce({
      id: "pref-1",
      dashboardLayout: null,
    });

    const res = await PATCH(patchRequest("sk-or-v1-new-key"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.customApiKey).toBe("sk-or-v1-new-key");
    expect(mockSet).toHaveBeenCalledWith(
      expect.objectContaining({ customApiKey: "sk-or-v1-new-key" }),
    );
  });
});
