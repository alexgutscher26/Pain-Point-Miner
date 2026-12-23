import { db } from "@/lib/db";
import { billingAuditLog } from "@/lib/db/schema";
import { logger } from "@/lib/logger";
import { getActiveRequestId } from "@/lib/request-context";

export const BILLING_AUDIT_EVENTS = {
  SCAN_STARTED: "scan.started",
  PLAN_UPGRADED: "plan.upgraded",
  PLAN_DOWNGRADED: "plan.downgraded",
  CREDITS_PURCHASED: "credits.purchased",
  LTD_REDEEMED: "ltd.redeemed",
} as const;

export type BillingAuditEvent =
  (typeof BILLING_AUDIT_EVENTS)[keyof typeof BILLING_AUDIT_EVENTS];

export type BillingAuditInput = {
  event: BillingAuditEvent | (string & {});
  /** Account the billing event applies to. */
  userId: string;
  /** User who caused the event, when different from the account owner. */
  actorId?: string | null;
  actorType?: "user" | "api_key" | "system" | "stripe_webhook";
  workspaceId?: string | null;
  requestId?: string | null;
  source?: string | null;
  resourceType?: string | null;
  resourceId?: string | null;
  amountUsd?: number | null;
  credits?: number | null;
  planFrom?: string | null;
  planTo?: string | null;
  ltdTier?: string | null;
  metadata?: Record<string, unknown>;
};

/**
 * Emit one structured audit log line and persist the same event in
 * `billing_audit_log`. Persistence failures are logged and never break the
 * billing flow that triggered them.
 */
export async function recordBillingAuditEvent(
  input: BillingAuditInput,
): Promise<string | null> {
  const id = crypto.randomUUID();
  const requestId = input.requestId ?? getActiveRequestId() ?? null;
  const actorType = input.actorType ?? "user";
  const payload = {
    event: "billing.audit",
    auditEvent: input.event,
    auditId: id,
    userId: input.userId,
    actorId: input.actorId ?? input.userId,
    actorType,
    workspaceId: input.workspaceId ?? null,
    requestId,
    source: input.source ?? null,
    resourceType: input.resourceType ?? null,
    resourceId: input.resourceId ?? null,
    amountUsd: input.amountUsd ?? null,
    credits: input.credits ?? null,
    planFrom: input.planFrom ?? null,
    planTo: input.planTo ?? null,
    ltdTier: input.ltdTier ?? null,
    metadata: input.metadata ?? {},
  };

  try {
    logger.info(payload, `billing audit: ${input.event}`);
  } catch {
    // Logging must never break billing.
  }

  try {
    await db.insert(billingAuditLog).values({
      id,
      event: input.event,
      userId: input.userId,
      actorId: input.actorId ?? input.userId,
      actorType,
      workspaceId: input.workspaceId ?? null,
      requestId,
      source: input.source ?? null,
      resourceType: input.resourceType ?? null,
      resourceId: input.resourceId ?? null,
      amountUsd: input.amountUsd ?? null,
      credits: input.credits ?? null,
      planFrom: input.planFrom ?? null,
      planTo: input.planTo ?? null,
      ltdTier: input.ltdTier ?? null,
      metadata: input.metadata ?? {},
      createdAt: new Date(),
    });
    return id;
  } catch (error) {
    logger.error(
      {
        event: "billing.audit.persist_failed",
        auditEvent: input.event,
        auditId: id,
        userId: input.userId,
        error: error instanceof Error ? error.message : String(error),
      },
      "Failed to persist billing audit event",
    );
    return null;
  }
}
