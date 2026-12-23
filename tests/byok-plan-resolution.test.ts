/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockWhere = vi.fn();
const mockFrom = vi.fn(() => ({ where: mockWhere }));
const mockSelect = vi.fn(() => ({ from: mockFrom }));

vi.mock("@/lib/auth", () => ({
  auth: { api: {} },
  sanitizeAuthHeaders: (headers: HeadersInit) => headers,
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: () => mockSelect(),
    query: { user: { findFirst: vi.fn() } },
  },
}));

import { resolveBackgroundPlan } from "@/lib/plan-resolver";

describe("worker BYOK plan resolution", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockWhere.mockResolvedValue([]);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("grants BYOK for a paid LTD tier without a subscription", async () => {
    vi.stubEnv("STRIPE_PLUGIN_ENABLED", "false");

    const plan = await resolveBackgroundPlan({
      userId: "user-founder",
      ltdTier: "founder",
    });
    expect(plan).toBe("founder");
    expect(mockSelect).not.toHaveBeenCalled();
  });

  it("grants BYOK for an active subscription", async () => {
    vi.stubEnv("STRIPE_PLUGIN_ENABLED", "true");
    mockWhere.mockResolvedValueOnce([
      { plan: "professional", status: "active" },
    ]);

    const plan = await resolveBackgroundPlan({
      userId: "user-sub",
      ltdTier: "none",
    });
    expect(plan).toBe("professional");
    expect(mockSelect).toHaveBeenCalled();
  });

  it("ignores trialing and canceled subscriptions", async () => {
    vi.stubEnv("STRIPE_PLUGIN_ENABLED", "true");
    mockWhere.mockResolvedValueOnce([
      { plan: "professional", status: "trialing" },
    ]);
    expect(
      await resolveBackgroundPlan({
        userId: "user-trial",
        ltdTier: "none",
      }),
    ).toBe("starter");

    mockWhere.mockResolvedValueOnce([{ plan: "founder", status: "canceled" }]);
    expect(
      await resolveBackgroundPlan({
        userId: "user-canceled",
        ltdTier: "none",
      }),
    ).toBe("starter");
  });

  it("ignores subscription rows when the Stripe plugin is disabled", async () => {
    vi.stubEnv("STRIPE_PLUGIN_ENABLED", "false");

    const plan = await resolveBackgroundPlan({
      userId: "user-free",
      ltdTier: "none",
    });
    expect(plan).toBe("starter");
    expect(mockSelect).not.toHaveBeenCalled();
  });
});
