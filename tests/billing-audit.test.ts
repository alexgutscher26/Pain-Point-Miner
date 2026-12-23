import { beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";

const { recordAuditMock } = vi.hoisted(() => ({
  recordAuditMock: vi.fn().mockResolvedValue("audit-id"),
}));

vi.mock("@/lib/audit-log", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/audit-log")>();
  return { ...actual, recordBillingAuditEvent: recordAuditMock };
});

vi.mock("@/lib/db", () => {
  const mockUserFind = vi.fn();
  return {
    db: {
      query: {
        user: { findFirst: mockUserFind },
        userPreferences: { findFirst: vi.fn() },
        opsAlertLog: { findFirst: vi.fn() },
      },
      update: vi.fn(() => ({
        set: vi.fn(() => ({ where: vi.fn(() => Promise.resolve()) })),
      })),
      insert: vi.fn(() => ({
        values: vi.fn(() => ({
          onConflictDoUpdate: vi.fn(() => Promise.resolve()),
        })),
      })),
    },
  };
});

vi.mock("@/lib/loops/service", () => ({
  sendLoopsEvent: vi.fn(() => Promise.resolve()),
}));

import { processStripeWebhookEvent } from "@/lib/billing-webhook";
import { db } from "@/lib/db";

function stripeEvent(
  id: string,
  type: Stripe.Event.Type,
  object: Record<string, unknown>,
): Stripe.Event {
  return {
    id,
    object: "event",
    api_version: "2025-01-27.acacia",
    created: 123456789,
    type,
    data: { object } as Stripe.Event.Data,
    livemode: false,
    pending_webhooks: 0,
    request: null,
  } as unknown as Stripe.Event;
}

describe("billing webhook audit events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    recordAuditMock.mockResolvedValue("audit-id");
  });

  it("emits credits.purchased for completed credit top-ups", async () => {
    const event = stripeEvent("evt_credit", "checkout.session.completed", {
      id: "cs_credit",
      object: "checkout.session",
      amount_total: 2900,
      metadata: {
        type: "credit_topup",
        userId: "user_credit",
        credits: "250",
        pack: "pro",
        amountPaid: "29",
      },
    });

    const result = await processStripeWebhookEvent(event);

    expect(result.handled).toBe(true);
    expect(recordAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "credits.purchased",
        userId: "user_credit",
        credits: 250,
        amountUsd: 29,
        resourceType: "checkout_session",
        resourceId: "cs_credit",
        requestId: "evt_credit",
        metadata: expect.objectContaining({ pack: "pro" }),
      }),
    );
  });

  it("emits ltd.redeemed when an LTD purchase completes", async () => {
    vi.mocked(db.query.user.findFirst).mockResolvedValueOnce({
      plan: "starter",
      ltdTier: "none",
    } as never);

    const event = stripeEvent("evt_ltd", "checkout.session.completed", {
      id: "cs_ltd",
      object: "checkout.session",
      customer: "cus_ltd",
      customer_details: { email: "buyer@example.com" },
      metadata: {
        type: "ltd_purchase",
        userId: "user_ltd",
        ltdTier: "founder",
        amountPaid: "149",
      },
    });

    const result = await processStripeWebhookEvent(event);

    expect(result.handled).toBe(true);
    expect(recordAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "ltd.redeemed",
        userId: "user_ltd",
        actorType: "stripe_webhook",
        amountUsd: 149,
        planFrom: "starter",
        planTo: "founder",
        ltdTier: "founder",
        resourceId: "cs_ltd",
      }),
    );
  });

  it("emits plan.upgraded for the real Stripe pro plan name", async () => {
    vi.mocked(db.query.user.findFirst).mockResolvedValueOnce({
      id: "user_sub",
      email: "sub@example.com",
      plan: "starter",
      ltdTier: "none",
      stripeCustomerId: "cus_sub",
    } as never);

    const event = stripeEvent("evt_sub", "customer.subscription.updated", {
      id: "sub_123",
      object: "subscription",
      customer: "cus_sub",
      status: "active",
      metadata: { userId: "user_sub", plan: "pro" },
      items: { data: [] },
    });

    const result = await processStripeWebhookEvent(event);

    expect(result.handled).toBe(true);
    expect(recordAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "plan.upgraded",
        userId: "user_sub",
        planFrom: "starter",
        planTo: "professional",
        resourceType: "subscription",
        resourceId: "sub_123",
      }),
    );
  });

  it("emits plan.upgraded for the real Stripe growth plan name", async () => {
    vi.mocked(db.query.user.findFirst).mockResolvedValueOnce({
      id: "user_growth",
      email: "growth@example.com",
      plan: "starter",
      ltdTier: "none",
      stripeCustomerId: "cus_growth",
    } as never);

    const event = stripeEvent("evt_growth", "customer.subscription.updated", {
      id: "sub_growth",
      object: "subscription",
      customer: "cus_growth",
      status: "active",
      metadata: { userId: "user_growth", plan: "growth" },
      items: { data: [] },
    });

    const result = await processStripeWebhookEvent(event);

    expect(result.handled).toBe(true);
    expect(recordAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "plan.upgraded",
        userId: "user_growth",
        planFrom: "starter",
        planTo: "founder",
        resourceId: "sub_growth",
      }),
    );
  });

  it("emits plan.downgraded when a subscription is deleted", async () => {
    vi.mocked(db.query.user.findFirst).mockResolvedValueOnce({
      id: "user_cancel",
      email: "cancel@example.com",
      plan: "professional",
      ltdTier: "none",
      stripeCustomerId: "cus_cancel",
    } as never);

    const event = stripeEvent("evt_cancel", "customer.subscription.deleted", {
      id: "sub_cancel",
      object: "subscription",
      customer: "cus_cancel",
      status: "canceled",
      metadata: { userId: "user_cancel" },
      items: { data: [] },
    });

    const result = await processStripeWebhookEvent(event);

    expect(result.handled).toBe(true);
    expect(recordAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "plan.downgraded",
        userId: "user_cancel",
        planFrom: "professional",
        planTo: "starter",
        resourceId: "sub_cancel",
      }),
    );
  });
});
