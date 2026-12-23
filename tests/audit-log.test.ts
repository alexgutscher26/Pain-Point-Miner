import { beforeEach, describe, expect, it, vi } from "vitest";

const { valuesMock } = vi.hoisted(() => ({ valuesMock: vi.fn() }));

vi.mock("@/lib/db", () => ({
  db: {
    insert: vi.fn(() => ({ values: valuesMock })),
  },
}));

import { BILLING_AUDIT_EVENTS, recordBillingAuditEvent } from "@/lib/audit-log";
import { db } from "@/lib/db";
import { runWithRequestContext } from "@/lib/request-context";

describe("recordBillingAuditEvent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    valuesMock.mockReset();
    valuesMock.mockResolvedValue({});
  });

  it("persists a billing audit row with request correlation", async () => {
    const id = await runWithRequestContext(
      { requestId: "req-scan-1", userId: "user-1" },
      () =>
        recordBillingAuditEvent({
          event: BILLING_AUDIT_EVENTS.SCAN_STARTED,
          userId: "user-1",
          workspaceId: "ws-1",
          source: "session",
          resourceType: "scraper",
          resourceId: "scraper-1",
          credits: 3,
          metadata: { keyword: "invoice" },
        }),
    );

    expect(id).toBeTruthy();
    expect(db.insert).toHaveBeenCalledTimes(1);
    expect(valuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "scan.started",
        userId: "user-1",
        actorType: "user",
        workspaceId: "ws-1",
        requestId: "req-scan-1",
        resourceType: "scraper",
        resourceId: "scraper-1",
        credits: 3,
        metadata: { keyword: "invoice" },
      }),
    );
  });

  it("keeps explicit audit values for webhook events", async () => {
    await recordBillingAuditEvent({
      event: BILLING_AUDIT_EVENTS.LTD_REDEEMED,
      userId: "buyer-1",
      actorId: "buyer-1",
      actorType: "stripe_webhook",
      requestId: "evt_123",
      source: "stripe_webhook",
      resourceType: "checkout_session",
      resourceId: "cs_123",
      amountUsd: 149,
      planFrom: "starter",
      planTo: "founder",
      ltdTier: "founder",
      metadata: { stripeEventId: "evt_123" },
    });

    expect(valuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "ltd.redeemed",
        actorType: "stripe_webhook",
        requestId: "evt_123",
        amountUsd: 149,
        planFrom: "starter",
        planTo: "founder",
        ltdTier: "founder",
      }),
    );
  });

  it("swallows persistence errors so billing flows continue", async () => {
    valuesMock.mockRejectedValueOnce(new Error("database offline"));

    const id = await recordBillingAuditEvent({
      event: BILLING_AUDIT_EVENTS.CREDITS_PURCHASED,
      userId: "user-2",
      credits: 50,
    });

    expect(id).toBeNull();
  });
});
